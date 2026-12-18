const test = require('node:test')
const assert = require('node:assert/strict')
const d = require('../nosql/document')
const m = require('../nosql/mongo')
const p = require('../nosql/pipeline')
const f = require('../nosql/firestore')
const tx = require('../nosql/transactions')
const choice = require('../nosql/choice')
const local = process.env.C10_TEST==='yes' ? test : test.skip
const client = m.makeClient()
const db = client.db('test_'+crypto.randomUUID())
test.after(()=>client.close())

test('1. Dokumendi suurus',()=>{
  const e = {id:1,name:'Proov'}
  const seats = [{id:'A01',free:true}]
  assert.equal(d.normalized(e,seats).seats[0].eventId,1)
  const doc = d.denormalized(e,seats)
  doc.comments=[]
  const comment={text:'a'.repeat(98)}
  const size=d.checkSize(comment).bytes
  let bytes=d.checkSize(doc).bytes
  while(bytes<=d.DOC_LIMIT) {
    bytes+=size+2+String(doc.comments.length).length
    doc.comments.push(comment)
  }
  assert.equal(d.checkSize(doc).ok,false)
  doc.comments.pop()
  assert.ok(d.checkSize(doc).ok)
  console.log(size,doc.comments.length,d.checkSize(doc).bytes)
  assert.equal(d.duplicationCost({copies:2000,changes:1,reads:50000}).writes,2000)
})
local('2. Skeem ja indeks',async()=>{
  const events=await m.makeCollectionWithSchema(db)
  const sample={name:'Proov',price:10,startsAt:new Date('2027-01-01'),venue:{city:'Tartu',name:'Saal'}}
  for(const change of [{name:undefined},{startsAt:'2027-01-01'},{price:-1},{venue:{name:'Saal'}}]) {
    const data={...sample,...change}
    if(!data.name) delete data.name
    await assert.rejects(events.insertOne(data),{code:121})
  }
  const rows=[]
  for(let i=0;i<2000;i++) rows.push({...sample,id:i,name:'Proovisündmus '+String(i).padStart(5,'0'),active:i%4===0})
  await events.insertMany(rows)
  await m.makeIndexes(events)
  assert.equal((await m.list(events,m.buildFilter('Proov','Tartu'))).length,10)
  for(const name of [/^Proovisündmus 001/,/ndmus 001/]) {
    const plan=m.explainPlan(await events.find({name}).hint({name:1}).explain('executionStats'))
    console.log(plan)
    assert.equal(plan.n,100)
  }
})
local('3. Koond ja liitmine',async()=>{
  const events=db.collection('events')
  const results=[]
  for(const pipeline of [p.BAD_ORDER,p.GOOD_ORDER]) {
    const plan=await events.aggregate(pipeline).explain('executionStats')
    console.log('dokumendid, võtmed',m.findField(plan,'totalDocsExamined'),m.findField(plan,'totalKeysExamined'))
    await p.aggregateAsStream(events,pipeline,row=>results.push(row))
  }
  assert.equal(results[0].count,500)
  assert.deepEqual(results[0],results[1])
  const orders=db.collection('tickets')
  await orders.insertMany(Array.from({length:200},(_,eventId)=>({eventId})))
  for(const indexed of [false,true]) {
    if(indexed) await events.createIndex({id:1})
    const plan=await orders.aggregate([p.orderSummary()[0]]).explain('executionStats')
    console.log(m.findField(plan,'strategy'),m.findField(plan,'executionTimeMillis'),m.findField(plan,'totalDocsExamined'))
    assert.equal((await orders.aggregate(p.orderSummary()).next()).income,2000)
  }
})
local('4. Kohad ja kuulaja',async t=>{
  const store=f.localStore()
  t.after(store.close)
  const events=store.db.collection('events')
  const run=crypto.randomUUID()
  const ref=events.doc(run)
  for(const day of [20,10,2]) await f.makeEvent(day===20?ref:events.doc(),{run,price:day===2?5:35-day,startsAt:new Date(Date.UTC(2027,0,day))})
  await f.makeSeats(ref,12)
  assert.equal((await f.readEvent(ref)).seats,undefined)
  const query=events.where('run','==',run).where('price','>',10)
  const start=performance.now()
  const rows=await f.readAll(query.orderBy('startsAt'))
  console.log('ms',performance.now()-start)
  assert.deepEqual(rows.map(r=>r.price),[25,15])
  assert.equal((await f.readAll(query.where('startsAt','>',new Date('2027-01-15')))).length,1)
  let stop
  try {
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Aeg läbi')),10000)
      timer.unref()
      stop=f.watchFreeSeats(ref,(n,changes)=>{
        console.log(n,changes.length,changes[0])
        if(n===12 && changes.length===12 && changes.every(c=>c[0]==='added')) f.markSold(ref,'A01').catch(reject)
        else if(n===11 && changes.length===1 && changes[0][0]==='removed') {clearTimeout(timer);resolve()}
        else reject(Error('Vale muudatus'))
      },reject)
    })
  } finally {stop()}
  const free=await f.allFreeSeats(store.db).get()
  assert.equal(free.docs.filter(doc=>doc.ref.parent.parent.id===run).length,11)
})
local('5. Üks koht ja kaks kirjutust',async t=>{
  const shows=db.collection('shows')
  await shows.insertMany([1,2].map(_id=>({_id,sold:0,seats:[{id:'A01',free:true}]})))
  const answers=await Promise.all(Array.from({length:100},()=>tx.buySeat(shows,1,'A01')))
  const show=await shows.findOne({_id:1})
  assert.deepEqual([show.seats.filter(s=>!s.free).length,show.sold,answers.filter(Boolean).length],[1,1,1])
  await assert.rejects(tx.buyInTwoPlaces(db,2,'A01',1),/Koht müüdud/)
  assert.ok((await shows.findOne({_id:2})).seats[0].free)
  assert.equal((await shows.findOne({_id:2})).sold,0)
  assert.equal(await db.collection('orders').countDocuments(),0)
  assert.ok(await tx.buyInTwoPlaces(db,2,'A01'))
  assert.equal(await db.collection('orders').countDocuments(),1)
  assert.equal((await tx.batchUpdate(shows,[1,2,3])).modifiedCount,2)
  assert.equal(await shows.countDocuments({checked:true}),2)
  const {MongoClient}=require('mongodb')
  const uri=m.readSettings(true)
  for (const single of [m.makeClient(true),new MongoClient(uri+'&retryWrites=false'),new MongoClient(uri,{retryWrites:false})]) {
    t.after(()=>single.close())
    await assert.rejects(tx.buyInTwoPlaces(single.db(db.databaseName),2,'A01'),err=>{
      console.log(err.message)
      return /does not support retryable writes|Transaction numbers are only allowed/.test(err.message)
    })
  }
})
local('6. Sama liides',async()=>{
  const repo=choice.mongoBackend(db)
  assert.ok(choice.backendFits(repo))
  await db.collection('venues').insertOne({id:1,name:'Saal'})
  const data={name:'Kontsert',startsAt:'2027-01-01',price:12,seatCount:10,venueId:1,organizerId:1}
  assert.deepEqual(await repo.add(data),{...data,id:1,venue:'Saal'})
  assert.equal(await repo.readTotal({q:'kont'}),1)
  assert.equal((await repo.update(1,{price:15})).price,15)
  assert.deepEqual(await repo.findAll(),[await repo.findById(1)])
  assert.ok(await repo.remove(1))
  assert.equal(await repo.findById(1),null)
})
