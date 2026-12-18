const { MongoClient } = require('mongodb')
const readSettings = standalone => standalone ? 'mongodb://127.0.0.1:27020/?directConnection=true' : 'mongodb://127.0.0.1:27019/?replicaSet=rs0'
const makeClient = standalone => new MongoClient(readSettings(standalone), {serverSelectionTimeoutMS:4000})
const INDEXES = [{name:1},{startsAt:1,id:1},{active:1,'venue.city':1,price:1}]
const RATIO_LIMIT = 10
const text = {bsonType:'string'}
const EVENT_SCHEMA = {
  bsonType:'object', required:['name','startsAt','price','venue'],
  properties:{name:text,startsAt:{bsonType:'date'},price:{bsonType:'number',minimum:0},
    venue:{bsonType:'object',required:['name','city'],properties:{name:text,city:text}}}
}
function makeCollectionWithSchema(db) {
  return db.createCollection('events',{validator:{$jsonSchema:EVENT_SCHEMA},validationLevel:'strict'})
}
async function makeIndexes(events) {
  for (const index of INDEXES) await events.createIndex(index)
}
function safeEquals(value) {
  if (typeof value !== 'string' && !Number.isFinite(value)) throw Error('Vigane väärtus')
  return {$eq:value}
}
function buildFilter(q='',city) {
  if (typeof q !== 'string' || q.length>100) throw Error('Vigane nimi')
  const filter = {}
  if (city) filter['venue.city'] = safeEquals(city)
  if (q) filter.name = new RegExp('^'+RegExp.escape(q))
  return filter
}
function list(events,filter) {
  return events.find(filter).project({_id:0,id:1,name:1,startsAt:1}).sort({startsAt:1,id:1}).limit(10).toArray()
}
function findField(obj,key) {
  if (!obj || typeof obj !== 'object') return
  if (Object.hasOwn(obj,key)) return obj[key]
  for (const child of Object.values(obj)) {
    const value = findField(child,key)
    if (value !== undefined) return value
  }
}
function explainPlan(plan) {
  const {totalKeysExamined:keys,totalDocsExamined:docs,nReturned:n} = plan.executionStats
  const ratio = (keys+docs)/Math.max(n,1)
  return {keys,docs,n,ratio,slow:ratio>RATIO_LIMIT,index:findField(plan.queryPlanner.winningPlan,'indexName')}
}
module.exports = {readSettings,makeClient,INDEXES,RATIO_LIMIT,EVENT_SCHEMA,makeCollectionWithSchema,makeIndexes,safeEquals,buildFilter,list,findField,explainPlan}
