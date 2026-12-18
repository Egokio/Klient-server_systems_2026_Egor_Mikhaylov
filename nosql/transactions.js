async function buySeat(events,id,seat,session) {
  const result = await events.updateOne(
    {_id:id,seats:{$elemMatch:{id:seat,free:true}}},
    {$set:{'seats.$.free':false},$inc:{sold:1}}, {session})
  return result.modifiedCount===1
}
async function buyInTwoPlaces(db,id,seat,secondId) {
  const session = db.client.startSession()
  try {
    return await session.withTransaction(async()=>{
      if (!await buySeat(db.collection('shows'),id,seat,session)) return false
      if (secondId!==undefined) {
        if (!await buySeat(db.collection('shows'),secondId,seat,session)) throw Error('Koht müüdud')
        await db.collection('orders').insertOne({eventId:secondId,seat},{session})
      }
      await db.collection('orders').insertOne({eventId:id,seat},{session})
      return true
    })
  } finally { await session.endSession() }
}
function batchUpdate(events,ids) {
  return events.bulkWrite(ids.map(id=>({updateOne:{filter:{_id:id},update:{$set:{checked:true}}}})))
}
const BATCH_VS_TX = {bulkWrite:'eraldi tulemused',transaction:'kõik või mitte midagi'}
const CAP = {CP:'kooskõla',AP:'kättesaadavus'}
const allowsEventual = action => ['statistika','soovitused'].includes(action)
module.exports = {buySeat,buyInTwoPlaces,batchUpdate,BATCH_VS_TX,CAP,allowsEventual}
