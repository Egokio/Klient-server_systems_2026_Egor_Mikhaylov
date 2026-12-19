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
  return '"' + createHash('sha256').update(text).digest('hex').slice(0, 16) + '"';
}

function tagsEqual(a, b, { weak = false } = {}) {
  if (!a || !b) return false;
  if (a === '*') return true;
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
    return { code: 304, headers: out, body: null };
  }
  return { code: 200, headers: out, body: resource };
}

function answerWrite(headers, resource, change) {
  const list = headers['if-match'] ?? headers['If-Match'];
  if (!list) return { code: 428 };
  if (!hasTag(list, stateTag(resource), false)) return { code: 412 };
  const next = typeof change === 'function' ? change({ ...resource }) : { ...resource, ...change };
  return { code: 200, headers: { ETag: stateTag(next) }, body: next };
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
