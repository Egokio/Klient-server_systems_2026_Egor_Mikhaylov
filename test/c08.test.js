const test = require('node:test')
const assert = require('node:assert/strict')
const {EventEmitter} = require('node:events')
const c = require('../server/channels')
const f = require('../server/files')
const j = require('../server/background-jobs')
const b = require('../server/cache')
const s = require('../server/scaling')

test('Kanal, sulgemine ja ping',()=>{
  const hub = c.createHub(), messages = []
  const socket = Object.assign(new EventEmitter(),{readyState:1,send:x=>messages.push(x),
    ping:()=>messages.push('ping'),terminate(){this.readyState=3}})
  c.authConnection(socket,1,id=>({id}))
  assert.equal(c.authConnection(socket,2,()=>assert.fail()).id,1)
  hub.join('A',socket)
  hub.send('B','teine')
  hub.send('A','oma')
  const tick = c.createHeartbeat(socket)
  tick()
  socket.emit('pong')
  tick()
  tick()
  hub.send('A','hilja')
  assert.deepEqual(messages,['oma','ping','ping'])
  assert.equal(hub.rooms.size,0)
  const r = c.createReconnector(()=>0)
  assert.deepEqual([r.next(),r.next(),r.next()],[500,1000,2000])
  r.success()
  assert.equal(r.next(),500)
  assert.deepEqual([1000,1006,4401,4429,4503].map(c.shouldReconnect),[false,true,false,true,true])
})

test('Ühe piksli PNG ja õigused',()=>{
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
  const file = f.checkFile('proov.png','image/png',png)
  assert.match(file.stored,/^[a-f0-9-]{36}[.]png$/)
  assert.equal(f.checkFile('proov.png','image/jpeg',png),null)
  assert.equal(f.checkFile('proov.jpg','image/png',png),null)
  file.owner=1
  assert.deepEqual([null,{id:2},{id:1}].map(u=>f.accessDecision(u,file).status),[401,403,200])
  assert.equal(f.accessDecision({id:1},file).cache,'private, no-store')
  assert.equal(f.accessDecision(null,{public:true}).status,200)
  const organizer = f.accessDecision({file, user:{id:2, role:'organizer'}})
  assert.equal(organizer.allow,true)
  assert.equal(organizer.cache,'private, no-store')
})

test('Võti ja kordus',()=>{
  const k = j.createIdempotency()
  const start = ()=>k.begin('a',{qty:1})
  assert.equal(start().state,'next')
  assert.equal(start().state,'running')
  k.fail('a')
  assert.equal(start().state,'next')
  k.finish('a',{id:5})
  assert.deepEqual(start(),{state:'repeat',response:{id:5}})
  assert.equal(k.begin('a',{qty:2}).state,'conflict')
})

test('Kiri, ajaaken ja hoiud',async()=>{
  const q = j.createQueue(2)
  const mail = j.mailJob({id:5},{name:'Jazz'})
  q.add(mail)
  assert.equal(q.add(mail),false)
  function offline(){throw Error('Paus')}
  await q.work(offline)
  assert.equal(q.waiting.length,1)
  await q.work(offline)
  assert.equal(q.dead[0].attempts,2)
  assert.equal(j.windowKey('cron',0),j.windowKey('cron',3599999))
  assert.notEqual(j.windowKey('cron',0),j.windowKey('cron',3600000))
  const holds=[{id:1,state:'pending',expires:1},{id:3,state:'paid',expires:1}]
  assert.deepEqual(j.releaseExpiredHolds(holds,2),[1])
  assert.deepEqual(j.releaseExpiredHolds(holds,2),[])
  assert.equal(holds[1].state,'paid')
})

test('Viis teadet',()=>{
  const results = b.STRATEGIES.map(name=>{
    const stream=b.createStream(name,3)
    for (let i=1;i<=5;i++) stream.push(i)
    return [stream.queue,stream.lost]
  })
  assert.deepEqual(results,[[[1,2,3,4,5],0],[[1,2,3],2],[[3,4,5],2],[[5],4]])
  assert.ok(b.shouldClose({bufferedAmount:1048577}))
})

test('LRU, silt ja aeg',()=>{
  let now=0
  const cache=b.createCache(2,100,()=>now)
  cache.set('a',1,['Jazz'])
  cache.set('b',2)
  assert.equal(cache.get('a'),1)
  cache.set('c',3,['Jazz'])
  assert.equal(cache.get('b'),undefined)
  assert.equal(cache.get('a'),1)
  cache.invalidate('Jazz')
  assert.equal(cache.get('a'),undefined)
  assert.equal(cache.get('c'),undefined)
  cache.set('d',4)
  now=100
  assert.equal(cache.get('d'),undefined)
  assert.equal(b.mayCache({method:'GET',status:200,public:true,user:1}),false)
})

test('Kaks serverit',()=>{
  const app={session:'in-memory',cache:'redis',uploaded_file:'in-memory'}
  assert.deepEqual(s.findProblems(app).map(x=>x.fix),['redis','object_store'])
  assert.deepEqual(s.findProblems({session:'redis'}),[])
})
