const test=require('node:test')
const a=require('node:assert/strict')
const i=require('../security/injection')
const x=require('../security/xss')
const c=require('../security/csrf')
const h=require('../security/headers')
const d=require('../security/dependencies')
const q=require('../security/quality')

test('Andmed on päringust eraldi',()=>{
  const result=i.eventQuery('Kevadkontsert','price')
  a.deepEqual(result.params,['Kevadkontsert'])
  a.equal(result.sql,'SELECT id,name FROM event WHERE name=? ORDER BY price')
  a.equal(i.isTrusted('database'),false)
  a.throws(()=>i.fromWhitelist('aasta'))
})
test('Tekst, atribuut ja URL',()=>{
  a.equal(x.escapeFor('text','Mari & Jaan'),'Mari &amp; Jaan')
  a.equal(x.escapeFor('attribute','"Jazz"'),'&quot;Jazz&quot;')
  a.equal(x.escapeFor('url','https://example.test/saal'),'https://example.test/saal')
  a.throws(()=>x.escapeFor('script','Jazz'))
  a.ok(x.gradeCsp(x.cspFor()))
})
test('Vormi võti ja vahetus',()=>{
  const ring=c.makeSecretRing(),id=require('node:crypto').randomUUID()
  const value=ring.issue(id)
  a.ok(ring.check(id,value))
  ring.rotate()
  a.ok(ring.check(id,value))
  ring.rotate()
  a.ok(!ring.check(id,value))
  a.ok(c.needsCsrfToken('POST'))
  a.deepEqual(c.validate({comment:'  Jazz  ',extra:1}),{comment:'Jazz'})
})
test('Aadressi otsus ilma võrguühenduseta',async()=>{
  a.ok(c.isPrivateAddress('127.0.0.1'))
  a.ok(c.isPrivateAddress('::1'))
  const answer=await c.isAllowedExternalUrl('https://example.test/',['example.test'],async()=>['93.184.216.34'])
  a.equal(answer.address,'93.184.216.34')
})
test('Päised ja seaded',()=>{
  a.deepEqual(h.gradeHeaders(h.securityHeaders()),{ok:true,missing:[],tooMuch:[]})
  a.ok(h.securityHeaders({https:true})['Strict-Transport-Security'])
  a.throws(()=>h.requireSecrets({},['CSRF_SECRET']),/CSRF_SECRET/)
  a.equal(h.makeExample({PORT:'3012'}),'PORT=3012')
})
test('Libisev aken testkellaga',()=>{
  let now=0
  const allow=h.makeRateLimiter({...h.LIMITS.purchase,now:()=>now})
  for(let n=0;n<10;n++) a.ok(allow.check('proov').allowed)
  a.deepEqual(allow.check('proov'),{allowed:false,retryAfter:60})
  now=60000
  a.ok(allow.check('proov').allowed)
  a.equal(h.lockMs(5),60000)
})
test('Logis on ainult vajalik',()=>{
  const record={user:{id:1,name:'Õppeostja',email:'test@example.test'},status:200}
  a.deepEqual(d.scrubForLog(record),{user:{id:1},status:200})
  a.ok(d.readAudit({metadata:{dependencies:{total:3},vulnerabilities:{total:1,high:1,critical:0}}}).stop)
})
test('Piirid ja tähtajad',()=>{
  const results=q.casesFor(100).map(n=>{
    try{c.validate({comment:typeof n==='number'?'a'.repeat(n):null});return true}
    catch{return false}
  })
  a.deepEqual(results,[true,true,false,false])
  a.equal(q.proof(true,false),'nägi muutust')
  a.equal(q.proof(true,true),'ei näinud muutust')
  a.equal(q.proof(false,false),'test oli juba katki')
  const end=30*86400000
  a.ok(!q.expired('web',0,end-1))
  a.ok(q.expired('web',0,end))
  a.ok(!q.isNeeded({field:'email',required:['id']}))
})
