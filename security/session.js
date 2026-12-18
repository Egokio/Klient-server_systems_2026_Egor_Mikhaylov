const {randomBytes}=require('node:crypto')
const {getDomain}=require('tldts')
const LIFETIME={absolute:12*3600000,idle:30*60000}
function makeId(){return randomBytes(32).toString('base64url')}
function isValid(s,now=Date.now()){
  return !!s && now-s.created<LIFETIME.absolute && now-s.last<LIFETIME.idle
}
function makeMemoryStore({now=Date.now}={}){
  const data=new Map()
  function make(userId){
    const id=makeId(),time=now()
    data.set(id,{userId,created:time,last:time})
    return id
  }
  function read(id){
    const s=data.get(id),time=now()
    if(!isValid(s,time)){data.delete(id);return null}
    s.last=time
    return {...s}
  }
  function deleteUser(userId,except){
    let count=0
    for(const [id,s] of data){
      if(s.userId===userId && id!==except){data.delete(id);count++}
    }
    return count
  }
  return {make,read,remove:id=>data.delete(id),deleteUser}
}
function bindSignIn(store,oldId,userId){
  store.remove(oldId)
  return store.make(userId)
}
function cookieOptions(){
  return {name:'__Host-session',path:'/',httpOnly:true,secure:true,sameSite:'Lax',maxAge:43200}
}
function cookieLine(id){
  const o=cookieOptions()
  return o.name+'='+encodeURIComponent(id)+'; Path=/; Max-Age='+(id?o.maxAge:0)+'; SameSite=Lax; HttpOnly; Secure'
}
function clearLine(){return cookieLine('')}
function site(url){
  const u=new URL(url)
  return u.protocol+'//'+(getDomain(u.hostname,{allowPrivateDomains:true})||u.hostname)
}
function sameSiteFor(a,b){return site(a)===site(b)}
module.exports={makeId,LIFETIME,isValid,makeMemoryStore,bindSignIn,cookieOptions,cookieLine,clearLine,sameSiteFor}
