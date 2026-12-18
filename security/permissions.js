function readCookie(line='',name){
  for(const part of line.split(';')){
    const item=part.trim()
    if(item.startsWith(name+'=')) return item.slice(name.length+1)
  }
  return null
}
function makeAuth({store,users}){
  return (req,res,next)=>{
    const session=store.read(readCookie(req.headers.cookie,'__Host-session'))
    req.user=session ? users.get(session.userId)??null : null
    next()
  }
}
function requireSignIn(req,res,next){
  if(!req.user) return res.status(401).send('Logi sisse')
  next()
}
const ROLES={buyer:['order:read'],organizer:['event:edit'],admin:['order:read','event:edit','report:read']}
function may(user,perm){
  return !!user && Object.hasOwn(ROLES,user.role) && ROLES[user.role].includes(perm)
}
function requirePermission(perm){
  return (req,res,next)=>requireSignIn(req,res,()=>{
    if(!may(req.user,perm)) return res.status(403).send('Õigus puudub')
    next()
  })
}
function mayWithObject(user,perm,obj){
  if(!user) return {status:401}
  if(!may(user,perm)) return {status:403}
  if(!obj) return {status:404}
  if(user.role==='admin') return {status:200,base:'all'}
  if(user.id!=null && user.id===obj.ownerId) return {status:200,base:'owner'}
  return {status:404}
}
const PUBLIC=[['GET',/^\/$/],['GET',/^\/api\/events(\/\d+)?$/],['POST',/^\/demo$/]]
function isPublic(method,path){return PUBLIC.some(([m,re])=>m===method && re.test(path))}
function protectedByDefault(req,res,next){
  if(isPublic(req.method,req.path)) return next()
  requireSignIn(req,res,next)
}
module.exports={makeAuth,readCookie,requireSignIn,ROLES,may,requirePermission,mayWithObject,PUBLIC,isPublic,protectedByDefault}

// Kohalik näidis. Ainult ajutised õppeandmed.
if(require.main===module){
  const app=require('express')()
  app.disable('x-powered-by')
  const {securityHeaders}=require('./headers')
  const s=require('./session')
  const store=s.makeMemoryStore()
  const users=new Map([[1,{id:1,role:'buyer'}]])
  app.use((req,res,next)=>{
    res.set(securityHeaders())
    res.set('Cache-Control','no-store')
    if(req.headers.host!=='localhost:3011') return res.sendStatus(400)
    if(req.method==='POST' && req.headers.origin!=='http://localhost:3011') return res.sendStatus(403)
    next()
  })
  app.use(makeAuth({store,users}),protectedByDefault)
  app.get('/',(req,res)=>{
    const content=req.user ? '<p>Õppeostja</p><a href="/api/me">Minu konto</a><form method="post" action="/logout"><button>Logi välja</button></form>' :
      '<form method="post" action="/demo"><button>Alusta prooviseanssi</button></form>'
    res.send('<meta charset=utf-8><title>C11 Piletikassa</title><h1>Piletikassa</h1>'+content)
  })
  app.post('/demo',(req,res)=>{
    const id=s.bindSignIn(store,readCookie(req.headers.cookie,'__Host-session'),1)
    res.set('Set-Cookie',s.cookieLine(id)).redirect(303,'/')
  })
  app.post('/logout',(req,res)=>{
    store.remove(readCookie(req.headers.cookie,'__Host-session'))
    res.set('Set-Cookie',s.clearLine()).redirect(303,'/')
  })
  app.get('/api/me',(req,res)=>res.json({id:req.user.id,role:req.user.role}))
  app.get('/api/events/42',(req,res)=>res.json({name:'Kevadkontsert'}))
  app.get('/api/reports',requirePermission('report:read'),(req,res)=>res.send('Aruanne'))
  app.listen(3011,'127.0.0.1')
}
