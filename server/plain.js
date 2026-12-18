import http from 'node:http';
import {readEvents} from './env.js';

export function readConfig(env=process.env) {
  const missing = ['DB_URL','APP_SECRET'].filter(key => !env[key]?.trim());
  if (missing.length) throw new Error('Puuduvad keskkonnamuutujad: ' + missing.join(', '));
  const port = Number(env.PORT ?? 3006);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new RangeError('Vigane PORT');
  return {port, dbUrl:env.DB_URL, secret:env.APP_SECRET};
}
export function configForLog(config) {
  return {port:config.port, dbUrl:'***', secret:'***'};
}
export function match(pattern, path) {
  const parts = pattern.split('/');
  const actual = path.split('/');
  if (parts.length !== actual.length) return null;
  const params = {};
  for (let i=0; i<parts.length; i++) {
    if (parts[i].startsWith(':') && actual[i]) params[parts[i].slice(1)] = actual[i];
    else if (parts[i] !== actual[i]) return null;
  }
  return params;
}
function json(res, code, value) {
  const text = JSON.stringify(value);
  res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(text)});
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
  return async (req,res) => {
    const path = req.url.split('?')[0];
    if (req.method === 'GET') {
      if (path === '/api/events') return json(res,200,data);
      const params = match('/api/events/:id',path);
      const item = params && data.find(e => String(e.id) === params.id);
      if (item) return json(res,200,item);
    }
    if (req.method === 'POST' && path === '/api/orders') {
      const order = await readBody(req);
      return json(res,200,{event:order?.event, qty:order?.qty, saved:false});
    }
    json(res,404,{error:'Ei leitud'});
  };
}
export function makeServer(data) {
  const handle = createHandler(data);
  return http.createServer((req,res) => {
    handle(req,res).catch(error => {
      if (res.headersSent) return res.destroy();
      const code = error instanceof RangeError ? 413 : error instanceof SyntaxError ? 400 : 500;
      json(res,code,{error:'Päring ebaõnnestus'});
    });
  });
}
if (import.meta.main) {
  const config = readConfig();
  console.log(configForLog(config));
  makeServer(await readEvents()).listen(config.port,'127.0.0.1');
}
