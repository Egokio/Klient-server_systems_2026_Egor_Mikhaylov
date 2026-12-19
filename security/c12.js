const http=require('node:http')
const {randomBytes}=require('node:crypto')
const {escapeFor}=require('./xss')
const {makeSecretRing,validate}=require('./csrf')
const {securityHeaders,makeRateLimiter,LIMITS,requireSecrets}=require('./headers')
const origin='http://localhost:3012'
function start(){
  const local=process.env.NODE_ENV!=='production'
  if(!local) requireSecrets(process.env,['CSRF_SECRET'])
  const key=local?randomBytes(32):Buffer.from(process.env.CSRF_SECRET||'','base64')
  if(key.length<32) throw Error('Vajan vähemalt 32 baiti')
  const ring=makeSecretRing(key),limiter=makeRateLimiter(LIMITS.browsing)
  /** @type {Map<string,{end:number,comment:string}>} */
  const sessions=new Map()
  return http.createServer(async(req,res)=>{
    for(const [name,value] of Object.entries(securityHeaders({https:!local}))) res.setHeader(name,value)
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','text/html; charset=utf-8')
    /** @param {number} code @param {string} text */
    function send(code,text){res.statusCode=code;res.end(text)}
    if(req.headers.host!=='localhost:3012') return send(400,'Kontrolli aadressi')
    const limit=limiter.check(req.socket.remoteAddress||'local')
    if(!limit.allowed){res.setHeader('Retry-After',limit.retryAfter);return send(429,'Proovi hiljem')}
    const now=Date.now()
    for(const [key,s] of sessions) if(s.end<=now) sessions.delete(key)
    let id=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('__Host-c12='))?.slice(11)||''
    let session=sessions.get(id)
    if(req.method==='GET' && req.url==='/'){
      if(!session){
        id=randomBytes(32).toString('base64url')
        session={end:now+900000,comment:''}
        sessions.set(id,session)
        res.setHeader('Set-Cookie','__Host-c12='+id+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=900')
      }
      return send(200,'<!doctype html><html lang="et"><meta charset="utf-8"><title>C12 Piletikassa</title>'+
        '<h1>Kevadkontsert</h1><p>Õppevorm. Kasuta ainult väljamõeldud teksti.</p>'+
        '<form method="post" action="/comment"><input type="hidden" name="csrf" value="'+ring.issue(id)+'">'+
        '<label>Kommentaar <input required maxlength="100" name="comment"></label> <button>Salvesta</button></form>'+
        '<p>Minu kommentaar: '+escapeFor('text',session.comment)+'</p></html>')
    }
    if(req.method!=='POST'||req.url!=='/comment') return send(404,'Ei leitud')
    if(!session||req.headers.origin!==origin) return send(403,'Ava vorm uuesti')
    if(req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded') return send(415,'Vajan vormi')
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){
        body+=chunk
        if(body.length>4096) return send(413,'Liiga pikk')
      }
      const form=new URLSearchParams(body)
      if(!ring.check(id,form.get('csrf')||'')||session.end<=Date.now()) return send(403,'Ava vorm uuesti')
      const clean=validate({comment:form.get('comment')})
      session.comment=clean.comment
      res.setHeader('Location','/')
      send(303,'Salvestatud')
    }catch{send(422,'Kontrolli kommentaari')}
  })
}
module.exports={start}
if(require.main===module) start().listen(3012,'127.0.0.1')
