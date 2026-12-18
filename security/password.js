const crypto=require('node:crypto')
const derive=require('node:util').promisify(crypto.scrypt)
const DEFAULTS={N:2**17,r:8,p:1}
const SAME_ERROR='Kontrolli e-posti ja parooli'
function checkPassword(p){
  return typeof p==='string' && [...p].length>=15 && p.length<=256
}
async function calculate(password,salt,N){
  return derive(password,salt,32,{...DEFAULTS,N,maxmem:256*1024*1024})
}
async function hash(password){
  if(!checkPassword(password)) throw Error('Vajan 15 kuni 256 märki')
  const salt=crypto.randomBytes(16)
  const key=await calculate(password,salt,DEFAULTS.N)
  return ['scrypt',DEFAULTS.N,8,1,salt.toString('hex'),key.toString('hex')].join('$')
}
async function check(password,stored){
  const [name,n,r,p,salt,key,...rest]=String(stored).split('$')
  if(name!=='scrypt'||!['32768','65536','131072'].includes(n)||r!=='8'||p!=='1'||rest.length) return false
  if(!/^[a-f0-9]{32}$/.test(salt)||!/^[a-f0-9]{64}$/.test(key)) return false
  const found=await calculate(password,Buffer.from(salt,'hex'),Number(n))
  return crypto.timingSafeEqual(found,Buffer.from(key,'hex'))
}
function needsRehash(stored){return !stored.startsWith('scrypt$'+DEFAULTS.N+'$8$1$')}
const FAKE_HASH=hash(crypto.randomBytes(32).toString('hex'))
async function signIn({users,email,password}){
  const fake=await FAKE_HASH
  const user=users.get(email)
  const ok=await check(password,user?.stored??fake)
  if(!ok||!user) return {error:SAME_ERROR}
  if(needsRehash(user.stored)) user.stored=await hash(password)
  return {id:user.id}
}
async function calibrate(targetMs){
  const value=crypto.randomBytes(24).toString('hex')
  const results=[]
  let chosen=null
  for(let power=12;power<=17;power++){
    const start=performance.now()
    await calculate(value,crypto.randomBytes(16),2**power)
    const ms=Math.round(performance.now()-start)
    results.push({power,ms})
    if(ms<=targetMs) chosen=power
  }
  return {results,chosen}
}
module.exports={DEFAULTS,SAME_ERROR,FAKE_HASH,hash,check,signIn,calibrate,checkPassword,needsRehash}
