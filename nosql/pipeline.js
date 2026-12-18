const GOOD_ORDER = [
  {$match:{active:true}},
  {$group:{_id:'$venue.city',count:{$sum:1},total:{$sum:'$price'}}},
  {$sort:{_id:1}},
  {$project:{_id:0,city:'$_id',count:1,total:1}}
]
const BAD_ORDER = [
  {$group:{_id:{city:'$venue.city',active:'$active'},count:{$sum:1},total:{$sum:'$price'}}},
  {$match:{'_id.active':true}},
  {$sort:{'_id.city':1}},
  {$project:{_id:0,city:'$_id.city',count:1,total:1}}
]
const citySummary = () => GOOD_ORDER
const orderSummary = () => [
  {$lookup:{from:'events',localField:'eventId',foreignField:'id',as:'event'}},
  {$unwind:'$event'},
  {$group:{_id:'$event.venue.city',tickets:{$sum:1},income:{$sum:'$event.price'}}},
  {$sort:{_id:1}}
]
const stageNames = pipeline => pipeline.map(stage => Object.keys(stage)[0])
const filterIsFirst = pipeline => stageNames(pipeline)[0]==='$match'
async function aggregateAsStream(collection,pipeline,visit) {
  for await (const row of collection.aggregate(pipeline,{allowDiskUse:true})) await visit(row)
}
const LIMITS = {documentMiB:16,stageMiB:100}
const adviseSummary = ({frequent,fixed}) => frequent && fixed ? 'counter in document' : 'pipeline'
module.exports = {GOOD_ORDER,BAD_ORDER,citySummary,orderSummary,stageNames,filterIsFirst,aggregateAsStream,LIMITS,adviseSummary}
