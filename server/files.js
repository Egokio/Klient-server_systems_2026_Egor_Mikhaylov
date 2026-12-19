const { randomUUID } = require('node:crypto')
const types = new Map([['png','image/png'],['jpg','image/jpeg'],['jpeg','image/jpeg'],['webp','image/webp'],['pdf','application/pdf']])
function safeName(ext) {
  if (!types.has(ext)) throw Error('Tundmatu laiend')
  return randomUUID()+'.'+ext
}
function detectType(b) {
  const hex = b.subarray(0,12).toString('hex')
  if (hex.startsWith('89504e470d0a1a0a')) return 'image/png'
  if (hex.startsWith('ffd8ff')) return 'image/jpeg'
  if (hex.startsWith('255044462d')) return 'application/pdf'
  if (hex.startsWith('52494646') && hex.endsWith('57454250') && hex.length===24) return 'image/webp'
  return null
}
function checkFile(name,type,buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length > 1024*1024) return null
  if (typeof name !== 'string' || !/^[\p{L}0-9 _-]{1,80}\.[a-zA-Z]{3,4}$/u.test(name)) return null
  const ext = name.split('.')[1].toLowerCase()
  if (!types.has(ext) || types.get(ext)!==type || detectType(buffer)!==type) return null
  return {original:name, stored:safeName(ext), type}
}
function mayRead(user,file) {
  return user?.role === 'organizer' || (user?.id != null && user.id === file.owner)
}
function accessDecision(user,file) {
  if (file === undefined && user?.file) {
    file = user.file
    user = user.user
  }
  if (file.public === true || file.isPublic === true) {
    return {status:200,code:200,allow:true,cache:'public, max-age=31536000, immutable'}
  }
  const status = !user ? 401 : mayRead(user,file) ? 200 : 403
  return {status, code:status, allow:status === 200, cache:'private, no-store'}
}
const STORES = {
  filesystem:{shared:false,backup:'eraldi koopia',download:'server'},
  database:{shared:true,backup:'koos andmetega',download:'server'},
  object_store:{shared:true,backup:'versioonid ja koopia',download:'otse'}
}
function suggestStore({small=false,transaction=false,local=false}) {
  if (small && transaction) return 'database'
  return local ? 'filesystem' : 'object_store'
}
module.exports = {safeName,detectType,checkFile,accessDecision,suggestStore,STORES}

// Kohalik proov. Hoiame ainult viimast õppefaili mälus.
if (require.main === module) {
  const express = require('express')
  const app = express()
  let last
  app.post('/upload',express.raw({type:()=>true,limit:'1mb'}),(req,res)=>{
    const file = checkFile(req.get('X-Name'),req.get('Content-Type'),req.body)
    if (!file) return res.sendStatus(422)
    last = {...file,bytes:req.body,public:false,owner:1}
    res.status(201).json(file)
  })
  app.get('/file',(req,res)=>{
    if (!last) return res.sendStatus(404)
    const decision = accessDecision(req.user,last)
    res.set('Cache-Control',decision.cache)
    if (decision.status !== 200) return res.sendStatus(decision.status)
    res.set('X-Content-Type-Options','nosniff').attachment(last.original).send(last.bytes)
  })
  app.get('/',(req,res)=>res.type('html').send('<meta charset=utf-8><title>C08 Piletikassa</title><h1>Õppefail</h1><p>'+(last ? 'Fail vastu võetud. '+last.type+' · '+last.bytes.length+' baiti' : 'Ootan faili')+'</p><a href="/file">Ava kaitstud fail</a>'))
  app.listen(3008,'127.0.0.1')
}
