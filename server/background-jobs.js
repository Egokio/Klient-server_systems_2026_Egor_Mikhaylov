const {isDeepStrictEqual} = require('node:util')
function createIdempotency() {
  const keys = new Map()
  return {
    begin(key,body) {
      if (!key) throw Error('Võti puudub')
      const old = keys.get(key)
      if (!old) {
        keys.set(key,{body:structuredClone(body)})
        return {state:'next'}
      }
      if (!isDeepStrictEqual(body,old.body)) return {state:'conflict'}
      if (!old.done) return {state:'running'}
      return {state:'repeat',response:structuredClone(old.response)}
    },
    finish(key,response) {
      const item = keys.get(key)
      if (item && !item.done) Object.assign(item,{done:true,response:structuredClone(response)})
    },
    fail(key) { if (!keys.get(key)?.done) keys.delete(key) }
  }
}
function createQueue(limit=3) {
  const waiting = [], dead = [], seen = new Set()
  function add(job) {
    if (seen.has(job.key)) return false
    seen.add(job.key)
    waiting.push({job,attempts:0})
    return true
  }
  async function work(send) {
    const item = waiting.shift()
    if (!item) return
    item.attempts++
    try { await send(item.job) }
    catch {
      if (item.attempts >= limit) dead.push(item)
      else waiting.push(item)
    }
  }
  return {waiting,dead,add,work}
}
function mailJob(order,event) {
  return {key:'mail:'+order.id,orderId:order.id,event:event.name}
}
function windowKey(job,time) {
  return job+':'+new Date(time).toISOString().slice(0,13)
}
function releaseExpiredHolds(holds,now) {
  const ids = []
  for (const hold of holds) {
    if (hold.state==='pending' && hold.expires<=now) {
      hold.state='released'
      ids.push(hold.id)
    }
  }
  return ids
}
module.exports = {createIdempotency,createQueue,mailJob,windowKey,releaseExpiredHolds}
