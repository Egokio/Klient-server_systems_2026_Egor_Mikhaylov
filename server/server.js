// C04 kohalik õppeserver. Käivita projekti kaustas: node server/server.js
const http = require('node:http');
const fs = require('node:fs');
const events = [{id:1, price:25}, {id:3, price:12}, {id:4, price:8}];
const orders = [];
let modified = new Date();
const cookies = ['c04_simple=1', 'c04_httponly=2; HttpOnly', 'c04_short=3; Max-Age=10',
  'c04_same_site=4; SameSite=Strict', 'c04_cross_site=5; SameSite=None; Secure'];

async function handle(req, res) {
  const { headers, method } = req;
  const path = req.url.split('?')[0];
  function send(code, data, extra = {}) {
    const body = code === 304 ? undefined : typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data);
    if (body != null) {
      res.setHeader('Content-Length', Buffer.byteLength(body));
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.writeHead(code, extra);
    res.end(method === 'HEAD' ? undefined : body);
  }
  if (path === '/') return send(200, fs.readFileSync(__dirname + '/katse.html'), {'Content-Type':'text/html; charset=utf-8'});
  if (headers.origin && headers.origin !== 'http://localhost:3004') return send(403);
  if (path === '/cors' || path === '/kinni' || path === '/sea' || path === '/kustuta') {
    if (path === '/cors') {
      res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3004');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, PUT');
      if (method === 'OPTIONS') return send(204);
    }
    if (method === 'POST' && path === '/sea') res.setHeader('Set-Cookie', cookies.map(c => c + '; Path=/'));
    if (method === 'POST' && path === '/kustuta') {
      res.setHeader('Set-Cookie', cookies.map(c => c.split('=')[0] + '=; Path=/; Max-Age=0; Secure'));
    }
    const names = (headers.cookie || '').split('; ').filter(c => c.startsWith('c04_')).map(c => c.split('=')[0]);
    return send(200, {method, names});
  }
  if (path.startsWith('/api/status/')) {
    const code = Number(path.split('/').pop());
    const extra = {301:{Location:'/api/events'},401:{'WWW-Authenticate':'Bearer realm="piletikassa"'},
      405:{Allow:'GET, HEAD, OPTIONS'},429:{'Retry-After':'5'}};
    return extra[code] ? send(code, undefined, extra[code]) : send(404);
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  const type = headers['content-type'] || '';
  if (path === '/api/mirror') {
    return send(200, {method, url:req.url, headers:Object.keys(headers), body_bytes:raw.length, body:raw.toString()});
  }
  if (path === '/api/orders' && method === 'POST') {
    let order;
    if (type.startsWith('application/json')) order = JSON.parse(raw.toString());
    else if (type.startsWith('multipart/form-data') || type.startsWith('application/x-www-form-urlencoded')) {
      const form = await new Response(raw, {headers:{'Content-Type':type}}).formData();
      order = Object.fromEntries(form);
    } else return send(415);
    orders.push(order);
    return send(201, {total:orders.length, order}, {Location:'/api/orders/' + orders.length});
  }
  if (path.startsWith('/api/orders/')) {
    const order = orders[Number(path.split('/').pop()) - 1];
    return send(order ? 200 : 404, order);
  }
  if (path === '/api/events' || path.startsWith('/api/events/')) {
    const cache = require('./cache');
    const index = events.findIndex(e => path === '/api/events/' + e.id);
    if (index < 0 && path !== '/api/events') return send(404);
    if (method === 'PUT' && index >= 0) {
      const {price} = JSON.parse(raw.toString());
      if (!Number.isFinite(price) || price < 0) return send(400);
      const result = cache.answerWrite(headers, events[index], {price});
      if (result.code === 200) {
        events[index] = result.body;
        modified = new Date();
      }
      return send(result.code, result.body, result.headers);
    }
    if (method === 'OPTIONS') return send(204, undefined, {Allow:'GET, HEAD, OPTIONS'});
    if (method !== 'GET' && method !== 'HEAD') return send(405);
    const result = cache.answerRead(headers, index < 0 ? events : events[index], {modified});
    res.setHeader('Cache-Control', cache.cacheHeader('revalidate'));
    return send(result.code, result.body, result.headers);
  }
  if (path === '/api/report') {
    const rep = require('./representation');
    const format = rep.pickRepresentation(headers.accept, ['application/json','text/csv']);
    if (!format) return send(406, undefined, {Vary:'Accept'});
    const csv = 'id,price\n' + events.map(e => e.id + ',' + e.price).join('\n');
    return send(200, format === 'text/csv' ? csv : events, rep.representationHeaders(format));
  }
  if (path === '/api/log') {
    const rep = require('./representation');
    const {range} = require('./range');
    const log = 'Pilet — ost\n'.repeat(100);
    const v = range(headers.range, Buffer.byteLength(log));
    const result = rep.rangeHeaders(v);
    return send(result.code, rep.rangeBody(log,v), {...result.headers,'Content-Type':'text/plain; charset=utf-8'});
  }
  send(404);
}

for (const port of [3004,3005]) {
  http.createServer((req,res) => {
    handle(req,res).catch(() => { res.statusCode = 400; res.end(); });
  }).listen(port, '127.0.0.1');
}
