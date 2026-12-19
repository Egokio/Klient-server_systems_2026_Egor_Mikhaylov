function precision(type) {
  if (type === '*/*') return 0;
  if (type.endsWith('/*')) return 1;
  return 2;
}

function parseAccept(header) {
  const list = [];
  for (const part of (header || '*/*').toLowerCase().split(',')) {
    const [type, ...params] = part.split(';').map(item => item.trim());
    let q = 1;
    for (const param of params) {
      if (param.startsWith('q=')) q = Number(param.slice(2));
    }
    if (type && q >= 0 && q <= 1) list.push({ type, q });
  }
  return list.sort((a, b) => b.q - a.q || precision(b.type) - precision(a.type));
}

function pickRepresentation(acceptHeader, offered) {
  const { matches } = require('./mime-match.js');
  const list = parseAccept(acceptHeader);
  let best = null;
  let score = 0;
  let rank = -1;
  for (const type of offered) {
    // Täpne keeld jääb kehtima ka siis, kui */* on lubatud.
    const rules = list.filter(rule => matches(rule.type, type));
    rules.sort((a, b) => precision(b.type) - precision(a.type));
    const rule = rules[0];
    if (!rule || rule.q === 0) continue;
    const level = precision(rule.type);
    if (rule.q > score || (rule.q === score && level > rank)) {
      best = type;
      score = rule.q;
      rank = level;
    }
  }
  return best;
}

function representationHeaders(type) {
  return { 'Content-Type': type, Vary: 'Accept' };
}

function rangeHeaders(v) {
  const headers = { 'Accept-Ranges': 'bytes' };
  if (v.kind === 'invalid') {
    headers['Content-Range'] = 'bytes */' + v.length;
  } else if (v.kind === 'partial') {
    headers['Content-Range'] = 'bytes ' + v.start + '-' + v.end + '/' + v.length;
    headers['Content-Length'] = String(v.end - v.start + 1);
  } else {
    headers['Content-Length'] = String(v.length);
  }
  const code = v.kind === 'invalid' ? 416 : v.kind === 'partial' ? 206 : 200;
  return { code, headers };
}

function rangeBody(text, v) {
  const bytes = Buffer.from(text);
  if (v.kind === 'invalid') return Buffer.alloc(0);
  if (v.kind === 'partial') return bytes.subarray(v.start, v.end + 1);
  return bytes;
}

module.exports = { parseAccept, pickRepresentation, representationHeaders, rangeHeaders, rangeBody };
