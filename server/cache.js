const { createHash } = require('node:crypto');

// Järjestan objektide võtmed, massiivi järjekord jääb samaks.
function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (value === null || typeof value !== 'object') return value;
  const result = Object.create(null);
  for (const key of Object.keys(value).sort()) result[key] = sorted(value[key]);
  return result;
}

function stateTag(obj) {
  const text = JSON.stringify(sorted(obj));
  return '"' + createHash('sha256').update(text).digest('hex') + '"';
}

function tagsEqual(a, b, { weak = false } = {}) {
  if (!a || !b) return false;
  if (weak) return a.replace(/^W\//, '') === b.replace(/^W\//, '');
  return !a.startsWith('W/') && a === b;
}

function hasTag(list, tag, weak) {
  if (list.trim() === '*') return true;
  return list.split(',').some(item => tagsEqual(item.trim(), tag, { weak }));
}

function httpDate(time) {
  return new Date(time).toUTCString();
}

function answerRead(headers, resource, { modified } = {}) {
  const tag = stateTag(resource);
  const out = { ETag: tag };
  if (modified != null) out['Last-Modified'] = httpDate(modified);
  const list = headers['if-none-match'] ?? headers['If-None-Match'];
  const since = headers['if-modified-since'] ?? headers['If-Modified-Since'];
  // Silt on kuupäevast tähtsam.
  if (list != null ? hasTag(list, tag, true) : Date.parse(out['Last-Modified']) <= Date.parse(since)) {
    return { status: 304, headers: out };
  }
  return { status: 200, headers: out, body: resource };
}

function answerWrite(headers, resource, change) {
  const list = headers['if-match'] ?? headers['If-Match'];
  if (!list) return { status: 428 };
  if (!hasTag(list, stateTag(resource), false)) return { status: 412 };
  const next = typeof change === 'function' ? change({ ...resource }) : { ...resource, ...change };
  return { status: 200, headers: { ETag: stateTag(next) }, body: next };
}

function cacheHeader(kind) {
  switch (kind) {
    case 'immutable': return 'public, max-age=31536000, immutable';
    case 'short': return 'public, max-age=60';
    case 'revalidate': return 'no-cache';
    case 'secret': return 'no-store, private';
    default: throw new RangeError('Tundmatu vahemälu laad');
  }
}

module.exports = { stateTag, tagsEqual, answerRead, answerWrite, cacheHeader, httpDate };

// C08. Aeglase kliendi teated ja serveri vahemälu.
const STRATEGIES = Object.assign(['buffer','drop_new','drop_old','last_only'],{
  buffer:{loses:'mitte midagi',fits:'tootmises mitte kunagi'},
  drop_new:{loses:'uued sõnumid',fits:'vanemad sõnumid tuleb saata'},
  drop_old:{loses:'vanad sõnumid',fits:'uuemad sõnumid on tähtsamad'},
  last_only:{loses:'vahepealsed seisud',fits:'ainult viimane seis on tähtis'}
})
function createStream(options,limit=3) {
  const legacy=typeof options==='string'
  const {strategy,cap,send}=legacy ? {strategy:options,cap:limit} : options
  if (!STRATEGIES.includes(strategy) || cap<1) throw Error('Vigane puhver')
  const queue=[]
  let lost=0
  function push(value) {
    if (strategy==='last_only') {
      lost += queue.length
      queue.length=0
    }
    if (queue.length>=cap && strategy!=='buffer') {
      lost++
      if (strategy==='drop_new') return
      queue.shift()
    }
    queue.push(value)
  }
  function clear(max=Infinity) {
    let count=0
    while (queue.length && count<max) {
      send(queue.shift())
      count++
    }
    return count
  }
  return legacy ? {queue,push,get lost(){return lost},read:()=>queue.shift()} :
    {add:push,pending:()=>queue.length,lost:()=>lost,clear}
}
function shouldClose(socket,limit=1024*1024) {
  return (typeof socket==='number' ? socket : socket.bufferedAmount)>limit
}
function createCache(options={},ttl=60000,now=Date.now) {
  const {cap=100,clock=now,ttl:lifetime=ttl}=typeof options==='number' ? {cap:options} : options
  const entries = new Map()
  let hits=0, misses=0
  function purge() {
    for (const [k,item] of entries) if (item.end<=clock()) entries.delete(k)
  }
  function set(key,value,tags=[]) {
    entries.delete(key)
    purge()
    entries.set(key,{value,tags,end:clock()+lifetime})
    if (entries.size>cap) entries.delete(entries.keys().next().value)
  }
  function get(key) {
    const item = entries.get(key)
    entries.delete(key)
    if (!item || item.end<=clock()) { misses++; return undefined }
    hits++
    entries.set(key,item)
    return item.value
  }
  function invalidate(tag) {
    let count=0
    for (const [key,item] of entries) {
      if (item.tags.includes(tag)) { entries.delete(key); count++ }
    }
    return count
  }
  return {get,set,invalidate,read:get,write:set,evictTag:invalidate,
    size(){purge();return entries.size},stats:()=>({hits,misses})}
}
function mayCache(response) {
  if ('method' in response) {
    return response.method==='GET' && response.status===200 && response.public===true &&
      !response.user && !response.setCookie && !/private|no-store|no-cache/i.test(response.cacheControl || '')
  }
  if (response.secret) return {allowed:false,reason:'Salajast vastust ei salvestata',ttl:0}
  if (response.perUser) return {allowed:false,reason:'Jagatud vahemälust võib vastus lekkida teisele kasutajale',ttl:0}
  return {allowed:true,ttl:response.changesOften ? 5000 : 300000}
}
module.exports.STRATEGIES=STRATEGIES
module.exports.createStream=createStream
module.exports.shouldClose=shouldClose
module.exports.createCache=createCache
module.exports.mayCache=mayCache
