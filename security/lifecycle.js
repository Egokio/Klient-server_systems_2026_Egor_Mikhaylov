const crypto=require('node:crypto')
const {check,hash,checkPassword}=require('./password')
const {makeStore}=require('./passwordless')
async function changePassword({user,oldPassword,newPassword,store,current}){
  const old=user.stored
  if(!await check(oldPassword,old)) return {status:403}
  if(!checkPassword(newPassword)) return {status:422}
  const next=await hash(newPassword)
  if(old!==user.stored || store.read(current)?.userId!==user.id) return {status:403}
  user.stored=next
  return {status:200,removed:store.deleteUser(user.id,current)}
}
function makeReset(sessions){
  const links=makeStore()
  async function reset(user,token,password){
    if(!checkPassword(password)||!links.use(user.id,token)) return false
    user.stored=await hash(password)
    sessions.deleteUser(user.id)
    return true
  }
  return {issue:links.issue,reset}
}
function totp(secret,{now=Date.now()}={}){
  const data=Buffer.alloc(8)
  data.writeBigUInt64BE(BigInt(Math.floor(now/30000)))
  const bytes=crypto.createHmac('sha1',secret).update(data).digest()
  const offset=bytes[19]&15
  const n=bytes.readUInt32BE(offset)&0x7fffffff
  return String(n%1000000).padStart(6,'0')
}
function checkTotp(secret,code,now=Date.now()){
  if(typeof code!=='string'||!/^\d{6}$/.test(code)) return false
  return [0,-1,1].some(step=>{
    const expected=totp(secret,{now:now+step*30000})
    return crypto.timingSafeEqual(Buffer.from(code),Buffer.from(expected))
  })
}
function makeTotpGuard(){
  const used=new Map()
  return (id,secret,code,now=Date.now())=>{
    for(const [key,end] of used) if(end<=now) used.delete(key)
    const key=id+':'+crypto.createHmac('sha256',secret).update(String(code)).digest('hex')
    if(used.has(key)||!checkTotp(secret,code,now)) return false
    used.set(key,now+90000)
    return true
  }
}
const STATE_PATH='/api/me'
function isSafePath(path){
  return typeof path==='string' && /^\/(?:[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/?)?$/.test(path) && path.length<=200
}
function redirectTarget(path){return isSafePath(path)?path:'/'}
function deletionPlan(){
  return ['Lõpeta sessioonid','Tühista märgid','Kustuta võtmed ja isikuandmed',
    'Eemalda ostu seos isikuga','Säilita nõutud aja jooksul summa ja kuupäev']
}
module.exports={changePassword,makeReset,totp,checkTotp,makeTotpGuard,STATE_PATH,isSafePath,redirectTarget,deletionPlan}
