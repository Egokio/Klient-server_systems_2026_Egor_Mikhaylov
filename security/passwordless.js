const crypto=require('node:crypto')
const makeToken=()=>crypto.randomBytes(32).toString('base64url')
const sha=data=>crypto.createHash('sha256').update(data).digest()
const hashToken=value=>sha(value).toString('hex')
function makeStore({now=Date.now,ttl=15*60000}={}){
  const records=new Map()
  function issue(userId){
    const token=makeToken()
    records.set(userId,{hash:hashToken(token),end:now()+ttl})
    return token
  }
  function use(userId,token){
    const item=records.get(userId)
    if(!item||item.hash!==hashToken(token)) return false
    records.delete(userId)
    return now()<item.end
  }
  return {issue,use,hasHash:id=>[...records.values()].some(item=>item.hash===id)}
}
function makeChallenge(){
  const store=makeStore({ttl:120000})
  const value=store.issue(1)
  return {value,use:answer=>store.use(1,answer)}
}
const rpIdHash=sha
// Lihtsustatud õppevorm. Server annab ette oodatud domeeni ja väljakutse.
function valid(data,expected,type){
  const client=JSON.parse(data.clientData.toString())
  const auth=data.authData
  if(client.type!==type||client.origin!==expected.origin||client.crossOrigin) return false
  if(auth.length<37||!auth.subarray(0,32).equals(rpIdHash(expected.rpId))) return false
  if(!(auth[32]&1)) return false
  return expected.challenge.use(client.challenge)
}
function verifyRegistration(data,expected){
  return valid(data,expected,'webauthn.create') && data.publicKey.asymmetricKeyDetails.namedCurve==='prime256v1'
}
function verifySignIn(data,expected,credential){
  if(!valid(data,expected,'webauthn.get')) return false
  const bytes=Buffer.concat([data.authData,sha(data.clientData)])
  if(!crypto.verify('sha256',bytes,credential.publicKey,data.signature)) return false
  const count=data.authData.readUInt32BE(33)
  if((count||credential.count) && count<=credential.count) return false
  credential.count=count
  return true
}
function adviseMethod({supportsPasskey,frequent}){
  return supportsPasskey && frequent ? 'passkey':'magic_link'
}
module.exports={makeToken,hashToken,makeStore,makeChallenge,rpIdHash,verifyRegistration,verifySignIn,adviseMethod}
