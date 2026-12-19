// Ainult kohaliku katse jaoks. Andmed on väljamõeldud.
const http = require('node:http');
const fs = require('node:fs');
const events = [{id:1, name:'Sügiskontsert', start:'2026-10-04T19:00', seats:420, sold:118},
  {id:2, name:'Teatriõhtu', start:'2026-10-08T18:00', seats:60, sold:60}];
let tries = 0;
let orders = 0;
const files = ['pilet.html','index.html','request.js','abort.js','api.js','sw.js'];

async function handle(req,res) {
  const url = new URL(req.url, 'http://localhost:3055');
  const path = url.pathname;
  const q = url.searchParams;
  const file = path === '/' ? 'pilet.html' : path.slice(1);
  res.setHeader('Cache-Control','no-cache');
  if (files.includes(file)) {
    res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8');
    return res.end(fs.readFileSync(__dirname + '/../public/' + file));
  }
  function send(status, data) {
    res.writeHead(status, {'Content-Type':'application/json'});
    res.end(JSON.stringify(data));
  }
  if (q.has('slow')) await new Promise(done => setTimeout(done, Math.min(5000, Number(q.get('slow')))));
  if (q.has('err')) return send(500, {error:'Tõrge'});
  if (q.has('retry') && ++tries % 3 !== 0) return send(503, {error:'Oota'});
  if (q.has('broken')) {
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end('{');
  }
  if (path === '/api/events') {
    const search = (q.get('search') || '').toLowerCase();
    return send(200, q.has('empty') ? [] : events.filter(event => event.name.toLowerCase().includes(search)));
  }
  const event = events.find(item => path === '/api/events/' + item.id);
  if (event) return send(200, event);
  if (path === '/api/events/1/seatmap') return send(200, ['A1','A2']);
  if (path === '/api/tickets/1') return send(200, {name:'Sügiskontsert', seat:'A1', demo:true});
  if (path === '/api/orders' && req.method === 'POST') {
    res.setHeader('Cache-Control','no-store');
    let text = '';
    for await (const part of req) text += part;
    const order = JSON.parse(text);
    if (order.event !== 1 || order.qty !== 1) return send(400, {error:'Kontrolli ostu'});
    return send(201, {number:++orders});
  }
  send(404, {error:'Ei leitud'});
}
http.createServer((req,res) => {
  handle(req,res).catch(() => {res.statusCode = 400; res.end();});
}).listen(Number(process.env.PORT ?? 3055), '127.0.0.1');
