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
  const doc = d.denormalized(e,seats).events[0]
  doc.comments=[]
  const comment={text:'a'.repeat(98)}
  const size=d.checkSize(comment).bytes
  let bytes=d.checkSize(doc).bytes
  while(bytes<=d.DOC_LIMIT) {
    bytes+=size+2+String(doc.comments.length).length
    doc.comments.push(comment)
  }
  assert.equal(d.checkSize(doc).fits,false)
  doc.comments.pop()
  assert.ok(d.checkSize(doc).fits)
  console.log(size,doc.comments.length,d.checkSize(doc).bytes)
  assert.equal(d.duplicationCost({copies:2000,changesPerDay:1,readsPerDay:50000}).writes,2000)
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
  await events.createIndex({'venue.city':1})
  const results=[]
  for(const pipeline of [p.BAD_ORDER,p.GOOD_ORDER]) {
    const plan=await events.aggregate(pipeline).explain('executionStats')
    console.log('dokumendid, votmed',m.findField(plan,'totalDocsExamined'),m.findField(plan,'totalKeysExamined'))
    const rows=[]
    assert.equal(await p.aggregateAsStream(db,pipeline,row=>rows.push(row)),1)
    results.push(rows[0])
  }
  assert.equal(results[0].eventCount,2000)
  assert.deepEqual(results[0],results[1])
  const tickets=db.collection('tickets')
  const rows=await events.find({}).project({_id:1}).limit(200).toArray()
  await tickets.insertMany(rows.map(e=>({eventId:e._id})))
  for(const indexed of [false,true]) {
    if(indexed) await tickets.createIndex({eventId:1})
    const plan=await events.aggregate([p.orderSummary()[0]]).explain('executionStats')
    console.log(m.findField(plan,'strategy'),m.findField(plan,'executionTimeMillis'),m.findField(plan,'totalDocsExamined'))
    const summary=await events.aggregate(p.orderSummary()).toArray()
    assert.equal(summary.reduce((total,row)=>total+row.sold,0),200)
  }
})
local('4. Kohad ja kuulaja',async t=>{
  const store=f.localStore()
  t.after(store.close)
  const events=store.db.collection('events')
  const run=crypto.randomUUID()
  const ref=events.doc(run)
  for(const day of [20,10,2]) await f.makeEvent(store.db,day===20?ref.id:events.doc().id,{run,price:day===2?5:35-day,startsAt:new Date(Date.UTC(2027,0,day))})
  await f.makeSeats(store.db,ref.id,3,4)
  assert.equal((await f.readEvent(store.db,ref.id)).seats,undefined)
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
      stop=f.watchFreeSeats(store.db,ref.id,{onChange:({free:n,changes})=>{
        console.log(n,changes.length,changes[0])
        if(n===12 && changes.length===12 && changes.every(c=>c.kind==='added')) f.markSold(store.db,ref.id,1,1,'demo').catch(reject)
        else if(n===11 && changes.length===1 && changes[0].kind==='removed') {clearTimeout(timer);resolve()}
        else reject(Error('Vale muudatus'))
      },err:reject})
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
  assert.ok(choice.backendFits(repo).fits)
  const data={id:'review-choice',name:'Kontsert',starts_at:'2027-01-01T00:00:00.000Z',price:12,seat_count:10,venue:{name:'Saal',city:'Tartu'}}
  assert.deepEqual(await repo.add(data),data)
  assert.equal(await repo.readTotal({search:'kont'}),1)
  assert.equal((await repo.update(data.id,{price:15})).price,15)
  assert.deepEqual(await repo.findAll({search:'kont'}),[await repo.findById(data.id)])
  assert.ok(await repo.remove(data.id))
  assert.equal(await repo.findById(data.id),null)
})
