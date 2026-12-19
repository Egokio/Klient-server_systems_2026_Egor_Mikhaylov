const {isDeepStrictEqual} = require('node:util')

function createIdempotency({ttl=Infinity, clock=Date.now}={}) {
  const keys = new Map()
  function begin(key,body) {
    if (!key) throw Error('Võti puudub')
    const old = keys.get(key)
    if (!old || old.expires<=clock()) {
      keys.set(key,{body:structuredClone(body),expires:clock()+ttl})
      return {state:'next'}
    }
    if (!isDeepStrictEqual(body,old.body)) return {state:'conflict'}
    if (!old.done) return {state:'running'}
    return {state:'repeat',response:structuredClone(old.response)}
  }
  function abort(key) { if (!keys.get(key)?.done) keys.delete(key) }
  return {
    begin,
    start(key,body) {
      const {state,...rest}=begin(key,body)
      return {kind:state,...rest}
    },
    finish(key,response) {
      const item = keys.get(key)
      if (item && !item.done) Object.assign(item,{done:true,response:structuredClone(response),expires:clock()+ttl})
    },
    abort,
    fail:abort
  }
}

function createQueue(options={}) {
  const legacy=typeof options==='number'
  const limit=legacy ? options : (options.maxAttempts ?? 3)
  const clock=legacy ? Date.now : (options.clock ?? Date.now)
  const waiting=[], dead=[], seen=new Set()
  let completed=0, nextId=1
  function add(job,data,{idempotencyKey}={}) {
    const oldStyle=typeof job==='object'
    const key=oldStyle ? job.key : idempotencyKey
    if (key && seen.has(key)) return oldStyle ? false : null
    if (key) seen.add(key)
    const item={id:nextId++,job:oldStyle ? job : {kind:job,data},attempts:0,createdAt:clock()}
    waiting.push(item)
    return oldStyle ? true : item.id
  }
  async function work(send) {
    const item = waiting.shift()
    if (!item) return
    item.attempts++
    try {
      const result=await send(item.job)
      completed++
      return {ok:true,result}
    } catch (error) {
      const retried=item.attempts<limit
      item.err=error.message
      if (retried) waiting.push(item)
      else dead.push(item)
      return {ok:false,retried}
    }
  }
  return {
    waiting,add,work,
    dead:legacy ? dead : ()=>dead.slice(),
    pending:()=>waiting.length,
    done:()=>completed,
    process:handlers=>work(job=>handlers[job.kind](job.data))
  }
}

function mailJob(order,event) {
  return {key:'mail:'+order.id,orderId:order.id,event:event.name,kind:'email',
    data:{target:order.email,topic:'Pilet: '+event.name,idempotencyKey:'email:order:'+order.id}}
}

function windowKey(job,time,windowMs=3600000) {
  return job+':'+Math.floor(time/windowMs)
}

function releaseExpiredHolds(holds,now) {
  const ids = []
  for (const hold of holds) {
    if (hold.state==='pending' && (hold.expiresAt ?? hold.expires)<=now) {
      hold.state=hold.expiresAt===undefined ? 'released' : 'expired'
      ids.push(hold.id)
    }
  }
  return ids
}
module.exports = {createIdempotency,createQueue,mailJob,windowKey,releaseExpiredHolds}
