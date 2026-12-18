const crypto=require('node:crypto')
const ip=require('ipaddr.js')
const {z}=require('zod')
/** @param {string} method */
function needsCsrfToken(method){return !['GET','HEAD','OPTIONS'].includes(method)}
function sameSiteEnough({method='GET',changes=false}={}){
  return !changes && !needsCsrfToken(method)
}
function makeSecretRing(key=crypto.randomBytes(32)){
  let keys=[key]
  /** @param {string} id @param {Buffer} secret */
  function mac(id,secret){return crypto.createHmac('sha256',secret).update(id).digest('base64url')}
  return {
    rotate(){keys=[crypto.randomBytes(32),keys[0]]},
    /** @param {string} id */
    issue(id){return mac(id,keys[0])},
    /** @param {string} id @param {string} token */
    check(id,token){
      if(!id||typeof token!=='string') return false
      const bytes=Buffer.from(token)
      return keys.some(k=>{
        const expected=Buffer.from(mac(id,k))
        return bytes.length===expected.length && crypto.timingSafeEqual(bytes,expected)
      })
    }
  }
}
const NORMALISATION=['Unicode NFC','eemalda ääretühikud','kontrolli pikkust']
const schema=z.object({comment:z.string().normalize().trim().min(1).max(100)})
/** @param {unknown} body */
function validate(body,rule=schema){return rule.parse(body)}
/** @param {string} address */
function isPrivateAddress(address){
  if(!ip.isValid(address)) return true
  const parsed=ip.process(address)
  if(parsed.kind()==='ipv6' && (parsed.toByteArray()[0]&224)!==32) return true
  return parsed.range()!=='unicast'
}
/** @param {string} value @param {string[]} allowed @param {(host:string)=>Promise<string[]>} resolve */
async function isAllowedExternalUrl(value,allowed,resolve){
  try{
    const u=new URL(value)
    if(u.protocol!=='https:'||u.username||u.password||u.port||!allowed.includes(u.hostname)) return null
    const host=u.hostname.replace(/^\[|\]$/g,'')
    const addresses=ip.isValid(host)?[host]:await resolve(host)
    if(!addresses.length||addresses.some(isPrivateAddress)) return null
    return {host,address:addresses[0]}
  }catch{return null}
}
module.exports={needsCsrfToken,sameSiteEnough,makeSecretRing,NORMALISATION,validate,isPrivateAddress,isAllowedExternalUrl}
