import http from 'node:http';
import {readEvents} from './env.js';

export function readConfig(env=process.env) {
  const sessionKey = env.SESSION_SECRET ?? env.APP_SECRET;
  const missing = [];
  if (!env.DB_URL?.trim()) missing.push('DB_URL');
  if (!sessionKey?.trim()) missing.push('SESSION_SECRET');
  if (missing.length) throw new Error('Puuduvad keskkonnamuutujad: ' + missing.join(', '));
  const port = Number(env.PORT ?? 3006);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new RangeError('Vigane PORT');
  return {port, databaseUrl:env.DB_URL, sessionKey, kind:env.NODE_ENV || 'development'};
}
export function configForLog(config) {
  return {port:config.port, databaseUrl:'***', sessionKey:'***', kind:config.kind};
}
export function match(pattern, path) {
  const parts = pattern.split('/');
  const actual = path.split('/');
  if (parts.length !== actual.length) return null;
  const params = {};
  for (let i=0; i<parts.length; i++) {
    if (parts[i].startsWith(':') && actual[i]) {
      try {params[parts[i].slice(1)] = decodeURIComponent(actual[i]);}
      catch {return null;}
    } else if (parts[i] !== actual[i]) return null;
  }
  return params;
}
function json(res, code, value, headers={}) {
  const text = JSON.stringify(value);
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(text), ...headers});
  res.end(text);
}
async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const part of req.iterator({destroyOnReturn:false})) {
    size += part.length;
    if (size > 1024 * 1024) {
      req.resume();
      throw new RangeError('Liiga suur keha');
    }
    chunks.push(part);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}
export function createHandler(data) {
  const events = structuredClone(data);
  const orders = [];
  let nextId = 9001;
  return async (req,res) => {
    const path = req.url.split('?')[0];
    if (req.method === 'GET') {
      if (path === '/api/events') return json(res,200,events);
      const params = match('/api/events/:id',path);
      const item = params && events.find(e => String(e.id) === params.id);
      if (item) return json(res,200,item);
      const orderParams = match('/api/orders/:id',path);
      const order = orderParams && orders.find(o => String(o.id) === orderParams.id);
      if (order) return json(res,200,order);
    }
    if (req.method === 'POST' && path === '/api/orders') {
      const body = await readBody(req);
      const item = events.find(e => e.id === body?.event);
      const qty = body?.qty;
      if (!item || !Number.isInteger(qty) || qty < 1) return json(res,422,{err:'Vigane sisend'});
      if (qty > item.seats - item.sold) return json(res,409,{err:'Kohti ei jätku'});
      const order = {id:nextId++, event:item.id, qty};
      item.sold += qty;
      orders.push(order);
      return json(res,201,order,{Location:'/api/orders/' + order.id});
    }
    json(res,404,{err:'Ei leitud'});
  };
}
export function makeServer(data) {
  const handle = createHandler(data);
  return http.createServer((req,res) => {
    handle(req,res).catch(error => {
      if (res.headersSent) return res.destroy();
      const code = error instanceof RangeError ? 413 : error instanceof SyntaxError ? 400 : 500;
      json(res,code,{err:'Päring ebaõnnestus'});
    });
  });
}
if (import.meta.main) {
  const config = readConfig();
  console.log(configForLog(config));
  makeServer(await readEvents()).listen(config.port,'127.0.0.1');
}
