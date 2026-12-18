const {randomBytes,createHash,createHmac,timingSafeEqual}=require('node:crypto')
const ALLOWED_ALG='HS256'
const issuer='piletikassa'
const seconds=()=>Math.floor(Date.now()/1000)
const makeState=()=>randomBytes(32).toString('base64url')
const digest=s=>createHash('sha256').update(s).digest('base64url')
const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url')
const decode=s=>JSON.parse(Buffer.from(s,'base64url').toString())
function mac(data,key){
  if(!Buffer.isBuffer(key)||key.length<32) throw Error('Vajan vähemalt 32 baiti')
  return createHmac('sha256',key).update(data).digest('base64url')
}
function sign(user,key,now=seconds()){
  const header=encode({typ:'JWT',alg:ALLOWED_ALG})
  const body=encode({sub:String(user.id),role:user.role,iss:issuer,iat:now,exp:now+300,jti:makeState()})
  const data=header+'.'+body
  return data+'.'+mac(data,key)
}
function verifyToken(token,key,revoked,now=seconds()){
  try{
    const parts=token.split('.')
    if(parts.length!==3) return null
    const [a,b,c]=parts
    const header=decode(a)
    if(header.alg!==ALLOWED_ALG||header.typ!=='JWT') return null
    const expected=Buffer.from(mac(a+'.'+b,key))
    const received=Buffer.from(c)
    if(received.length!==expected.length||!timingSafeEqual(received,expected)) return null
    const data=decode(b)
    if(data.iss!==issuer||!data.jti||!data.sub||!Number.isInteger(data.exp)||!Number.isInteger(data.iat)) return null
    if(data.iat>now||data.exp<=now||revoked?.has(data.jti,now)) return null
    return data
  }catch{return null}
}
function makeRevocationList(){
  const ids=new Map()
  return {
    revoke(data){ids.set(data.jti,data.exp)},
    has(id,now=seconds()){
      for(const [jti,end] of ids) if(end<=now) ids.delete(jti)
      return ids.has(id)
    }
  }
}
// Üks ahel ühe sisselogimise kohta.
function makeRefreshChain(now=seconds){
  const used=new Set(),end=now()+86400
  const first=makeState()
  let current=digest(first)
  function rotate(value){
    const id=digest(value)
    if(used.has(id)) current=null
    if(current!==id||now()>=end) return null
    used.add(id)
    const next=makeState()
    current=digest(next)
    return next
  }
  return {first,rotate,close(){current=null}}
}
const FLOW=['OIDC: state ja nonce istungisse','PKCE S256 väljakutse','tagasisuunamisel kontrolli state',
  'vaheta kood koos verifieriga','kontrolli ID-märgi allkirja, iss, aud, exp ja nonce']
function makePkce(){
  const verifier=makeState()
  return {verifier,challenge:digest(verifier),method:'S256'}
}
function checkPkce(verifier,challenge){return digest(verifier)===challenge}
module.exports={ALLOWED_ALG,sign,verifyToken,makeRevocationList,makeRefreshChain,FLOW,makeState,makePkce,checkPkce}
