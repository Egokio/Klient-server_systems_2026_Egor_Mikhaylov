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
const STRATEGIES = ['buffer','drop_new','drop_old','last_only']
function createStream(strategy,limit=3) {
  if (!STRATEGIES.includes(strategy) || limit<1) throw Error('Vigane puhver')
  const queue = []
  let lost = 0
  function push(value) {
    if (strategy==='last_only') {
      lost += queue.length
      queue.length = 0
    }
    if (queue.length>=limit && strategy!=='buffer') {
      lost++
      if (strategy==='drop_new') return
      queue.shift()
    }
    queue.push(value)
  }
  return {queue,push,get lost(){return lost},read:()=>queue.shift()}
}
function shouldClose(socket,limit=1024*1024) {
  return socket.bufferedAmount > limit
}
function createCache(max=100,ttl=60000,now=Date.now) {
  const entries = new Map()
  function set(key,value,tags=[]) {
    entries.delete(key)
    for (const [k,item] of entries) if (item.end<=now()) entries.delete(k)
    entries.set(key,{value,tags,end:now()+ttl})
    if (entries.size>max) entries.delete(entries.keys().next().value)
  }
  function get(key) {
    const item = entries.get(key)
    entries.delete(key)
    if (!item || item.end<=now()) return undefined
    entries.set(key,item)
    return item.value
  }
  function invalidate(tag) {
    for (const [key,item] of entries) if (item.tags.includes(tag)) entries.delete(key)
  }
  return {get,set,invalidate}
}
function mayCache(response) {
  return response.method==='GET' && response.status===200 && response.public===true &&
    !response.user && !response.setCookie && !/private|no-store|no-cache/i.test(response.cacheControl || '')
}
Object.assign(module.exports,{STRATEGIES,createStream,shouldClose,createCache,mayCache})
