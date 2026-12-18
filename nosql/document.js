const {BSON} = require('mongodb')
const DOC_LIMIT = 16*1024*1024
const FAMILIES = ['document','key_value','column','graph']
function normalized(event,seats) {
  return {events:[event],seats:seats.map(s=>({...s,eventId:event.id}))}
}
function denormalized(event,seats) { return {...event,seats} }
function duplicationCost({copies,changes,reads}) {
  return {writes:copies*changes,savedReads:reads}
}
function checkSize(doc) {
  const bytes = BSON.calculateObjectSize(doc)
  return {bytes,ok:bytes<=DOC_LIMIT}
}
function growingArray({bounded}) { return !bounded }
function pickShape({bounded,together,shared,frequentUpdates}) {
  return bounded && together && !shared && !frequentUpdates ? 'embed' : 'reference'
}
module.exports = {FAMILIES,normalized,denormalized,duplicationCost,checkSize,DOC_LIMIT,growingArray,pickShape}
