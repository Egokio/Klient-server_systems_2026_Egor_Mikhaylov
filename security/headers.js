const {cspFor}=require('./xss')
const HEADERS={
  'Content-Security-Policy':cspFor(),
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Referrer-Policy':'same-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy':'same-origin'
}
const REMOVE=['Server','X-Powered-By']
function securityHeaders({https=false}={}){
  return https?{...HEADERS,'Strict-Transport-Security':'max-age=31536000'}:{...HEADERS}
}
/** @param {Record<string,string>} h */
function gradeHeaders(h){
  const names=Object.keys(h).map(n=>n.toLowerCase())
  return {missing:Object.keys(HEADERS).filter(n=>!names.includes(n.toLowerCase())),
    extra:REMOVE.filter(n=>names.includes(n.toLowerCase()))}
}
const LIMITS={browse:{max:300,ms:60000},login:{max:5,ms:900000},buy:{max:10,ms:60000}}
function makeRateLimiter(now=Date.now){
  /** @type {Map<string,number[]>} */
  const visits=new Map()
  /** @param {keyof typeof LIMITS} kind @param {string} id */
  return function allow(kind,id){
    const key=kind+':'+id,time=now(),limit=LIMITS[kind]
    for(const [k,v] of visits) if(v[v.length-1]<=time-900000) visits.delete(k)
    const times=(visits.get(key)||[]).filter(t=>t>time-limit.ms)
    if(times.length>=limit.max) return {ok:false,retryAfter:Math.ceil((times[0]+limit.ms-time)/1000)}
    times.push(time)
    visits.set(key,times)
    return {ok:true,retryAfter:0}
  }
}
/** @param {number} n */
function lockMs(n){return n<1?0:Math.min(60000,1000*2**(n-1))}
const NEVER_IN_GIT=['.env','võtmed','andmebaas','logid']
/** @param {Record<string,string|undefined>} env @param {string[]} names */
function requireSecrets(env,names){
  for(const name of names) if(!env[name]?.trim()) throw Error('Puudub '+name)
}
/** @param {Record<string,string|undefined>} env */
function makeExample(env){return Object.keys(env).filter(n=>/^[A-Z_][A-Z0-9_]*$/.test(n)).map(n=>n+'=').join('\n')}
module.exports={HEADERS,REMOVE,securityHeaders,gradeHeaders,LIMITS,makeRateLimiter,lockMs,NEVER_IN_GIT,requireSecrets,makeExample}
