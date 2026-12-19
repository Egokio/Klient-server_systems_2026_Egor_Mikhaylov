const test=require('node:test')
const a=require('node:assert/strict')
const crypto=require('node:crypto')
const p=require('../security/password')
const s=require('../security/session')
const t=require('../security/tokens')
const m=require('../security/passwordless')
const r=require('../security/permissions')
const l=require('../security/lifecycle')
const random=()=>crypto.randomBytes(24).toString('hex')

test('Parool ja mõõtmine',async()=>{
  await p.FAKE_HASH
  const password=random(),stored=await p.hash(password)
  a.ok(stored!==await p.hash(password))
  a.equal(await p.check(password,''),false)
  a.equal(p.needsRehash(stored),false)
  const users=new Map([['test@example.test',{id:1,stored}]])
  a.equal((await p.signIn({users,email:'test@example.test',password})).id,1)
  const other=random()
  for(const email of ['test@example.test','proov@example.test']){
    const start=performance.now()
    const answer=await p.signIn({users,email,password:other})
    a.equal(answer.error,p.SAME_ERROR)
    console.log('Kontroll ms',Math.round(performance.now()-start))
  }
  console.log(await p.calibrate(1000))
  const bcrypt=require('bcryptjs')
  for(const cost of [10,11]){
    const start=performance.now()
    await bcrypt.hash(password,cost)
    console.log('bcrypt',cost,Math.round(performance.now()-start))
  }
})
test('Sessioon',()=>{
  a.equal(new Set(Array.from({length:2000},()=>s.makeId())).size,2000)
  let time=0
  const store=s.makeMemoryStore({now:()=>time})
  const first=store.make(1),other=store.make(2)
  const id=s.bindSignIn(store,first,1)
  a.equal(store.read(first),null)
  a.equal(store.read(id).userId,1)
  a.equal(store.deleteUser(1),1)
  a.ok(store.read(other))
  time=s.LIFETIME.idle
  a.equal(store.read(other),null)
  a.equal(s.isValid({expires:43200000,last:43200000},{now:43200000}).valid,false)
  for(const part of ['__Host-session=','Path=/','HttpOnly','Secure','SameSite=Lax']){
    a.ok(s.cookieLine(id).includes(part)&&s.clearLine().includes(part))
  }
  a.ok(!s.cookieLine(id).includes('Domain='))
  a.ok(s.clearLine().includes('Max-Age=0'))
  a.ok(s.sameSiteFor('http://localhost:3000','http://localhost:5173'))
  a.ok(!s.sameSiteFor('http://example.test','https://example.test'))
})
test('JWT, tühistamine, PKCE',()=>{
  const key=crypto.randomBytes(32),list=t.makeRevocationList()
  const token=t.sign({id:1,role:'buyer'},key,100)
  const data=t.verifyToken(token,key,list,101)
  a.equal(data.sub,'1')
  a.ok(!t.verifyToken(token,key,list,400))
  list.revoke(data)
  a.ok(!t.verifyToken(token,key,list,102))
  a.equal(list.has(data.jti,400),false)
  const chain=t.makeRefreshChain()
  const next=chain.rotate(chain.first)
  a.ok(next && next!==chain.first)
  chain.close()
  a.ok(!chain.rotate(next))
  const pair=t.makePkce()
  a.ok(t.checkPkce(pair.verifier,pair.challenge))
  a.ok(t.makeState()!==t.makeState())
})
test('Ühekordne link',()=>{
  a.equal(new Set(Array.from({length:1000},()=>m.makeToken())).size,1000)
  let time=0
  const store=m.makeStore({now:()=>time})
  const token=store.issue(1)
  a.ok(store.hasHash(m.hashToken(token))&&!store.hasHash(token))
  a.ok(store.use(1,token))
  a.ok(!store.use(1,token))
  const old=store.issue(1),latest=store.issue(1)
  a.ok(!store.use(1,old))
  time=900000
  a.ok(!store.use(1,latest))
})
test('P-256 õppeautentija',()=>{
  const {privateKey,publicKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'})
  const origin='https://pilet.example.test',rpId='pilet.example.test'
  const authData=Buffer.alloc(37)
  m.rpIdHash(rpId).copy(authData)
  authData[32]=1
  const client=(type,c)=>Buffer.from(JSON.stringify({type,origin,challenge:c.value}))
  const reg=m.makeChallenge()
  a.ok(m.verifyRegistration({authData,clientData:client('webauthn.create',reg),publicKey},{origin,rpId,challenge:reg}))
  const challenge=m.makeChallenge(),clientData=client('webauthn.get',challenge)
  authData.writeUInt32BE(1,33)
  const bytes=Buffer.concat([authData,crypto.createHash('sha256').update(clientData).digest()])
  const signature=crypto.sign('sha256',bytes,privateKey)
  const credential={publicKey,count:0}
  a.ok(m.verifySignIn({authData,clientData,signature},{origin,rpId,challenge},credential))
  a.equal(credential.count,1)
})
test('Õigused',()=>{
  const owner={id:1,role:'organizer'},event={ownerId:1},perm='event:edit'
  a.equal(r.mayWithObject(null,perm,event).status,401)
  a.equal(r.mayWithObject({id:2,role:'buyer'},perm,event).status,403)
  a.equal(r.mayWithObject(owner,perm,event).base,'owner')
  a.equal(r.mayWithObject({id:2,role:'organizer'},perm,event).status,404)
  a.equal(r.mayWithObject({id:3,role:'admin'},perm,event).base,'all')
  a.ok(r.isPublic('GET','/api/events/42'))
  a.ok(!r.isPublic('DELETE','/api/events/42'))
  a.ok(!r.isPublic('GET','/api/reports'))
})
test('Vahetus ja taastamine',async()=>{
  const oldPassword=random(),newPassword=random()
  const user={id:1,stored:await p.hash(oldPassword)}
  const store=s.makeMemoryStore(),current=store.make(1)
  store.make(1);store.make(1)
  const change={user,oldPassword,newPassword,store,current}
  a.equal((await l.changePassword({...change,oldPassword:random()})).status,403)
  a.equal((await l.changePassword(change)).removed,2)
  a.ok(store.read(current))
  const reset=l.makeReset(store)
  a.ok(await reset.reset(user,reset.issue(1),random()))
  a.equal(store.read(current),null)
})
test('Kell ja suunamine',()=>{
  const secret=crypto.randomBytes(20),now=300000
  const code=l.totp(secret,{now})
  a.deepEqual([0,1,2].map(i=>l.checkTotp(secret,code,now+i*30000)),[true,true,false])
  const guard=l.makeTotpGuard()
  a.ok(guard(1,secret,code,now))
  a.ok(!guard(1,secret,code,now))
  a.deepEqual(['/','/konto','/ost/1','konto'].map(l.redirectTarget),['/','/konto','/ost/1','/'])
  a.equal(l.deletionPlan().length,5)
})
