const {makeClient,safeEquals} = require('./mongo')
const INTERFACE = ['findById','findAll','readTotal','add','update','remove']
const backendFits = repo => INTERFACE.every(key=>typeof repo[key]==='function')
const PORTABLE = ['teenus','marsruudid','valideerimine']
const CRITERIA = ['Kas on palju seoseid?','Kas müük peab olema atomaarne?','Kas klient vajab kuulajat?','Kas dokumendid erinevad?','Kas eelarve on piiratud?']
function advise({relations,sale,live,flexible,lowBudget}) {
  if (relations || sale) return 'SQL'
  if (live && !lowBudget) return 'Firestore'
  return flexible ? 'MongoDB' : 'SQL'
}
const hybridOk = ({oneOwner,oneWay}) => oneOwner && oneWay
const MIGRATION_STEPS = ['varukoopia','koopia teisendus','võrdlus','ümberlülitus koos tagasiteega','vana baasi kustutamine']
function createEventRepo(db) {
  const events = db.collection('catalog')
  const projection = {_id:0}
  function filter(q) {
    if (typeof q!=='string' || q.length>100) throw Error('Vigane otsing')
    return q ? {name:new RegExp(RegExp.escape(q),'i')} : {}
  }
  async function fields(data) {
    const result = {}
    for (const key of ['name','startsAt','price','seatCount','venueId']) {
      if (Object.hasOwn(data,key)) result[key]=data[key]
    }
    if (result.venueId!==undefined) {
      const venue = await db.collection('venues').findOne({id:safeEquals(result.venueId)})
      if (!venue) throw Error('Saal puudub')
      result.venue = venue.name
    }
    return result
  }
  function findById(id) { return events.findOne({id:safeEquals(id)},{projection}) }
  return {
    findById,
    findAll({q='',sort='startsAt',direction='asc',page=1,per=10}={}) {
      if (!['name','startsAt','price','id'].includes(sort)) sort='startsAt'
      if (!Number.isSafeInteger(page)||!Number.isSafeInteger(per)||page<1||per<1) throw Error('Vigane leht')
      const order = {[sort]:direction==='desc'?-1:1}
      if (sort!=='id') order.id=1
      return events.find(filter(q),{projection}).sort(order).skip((page-1)*per).limit(per).toArray()
    },
    readTotal({q=''}={}) { return events.countDocuments(filter(q)) },
    async add(data) {
      const values = await fields(data)
      const counter = await db.collection('counters').findOneAndUpdate({_id:'catalog'},{$inc:{id:1}},{upsert:true,returnDocument:'after'})
      await events.insertOne({...values,id:counter.id,organizerId:data.organizerId})
      return findById(counter.id)
    },
    async update(id,change) {
      await events.updateOne({id:safeEquals(id)},{$set:await fields(change)})
      return findById(id)
    },
    async remove(id) { return (await events.deleteOne({id:safeEquals(id)})).deletedCount===1 }
  }
}
module.exports = {mongoBackend:createEventRepo,createEventRepo,INTERFACE,backendFits,PORTABLE,CRITERIA,advise,hybridOk,MIGRATION_STEPS}

if (require.main===module) {
  const db = makeClient().db('demo_'+crypto.randomUUID())
  const repo = createEventRepo(db)
  async function start() {
    await db.collection('venues').insertOne({id:1,name:'Proovisaal'})
    await repo.add({name:'C10 proov',price:12,startsAt:'2027-01-01',seatCount:12,venueId:1,organizerId:1})
    require('node:http').createServer(async(req,res)=>{
      if (req.method!=='GET'||req.url!=='/events') return res.writeHead(404).end()
      try {
        const rows = await repo.findAll()
        res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(rows))
      } catch { res.writeHead(503).end() }
    }).listen(31010,'127.0.0.1')
  }
  start()
}
