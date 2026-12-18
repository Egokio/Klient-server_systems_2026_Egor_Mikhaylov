import {randomUUID} from 'node:crypto';
import {NotFound, makeErrorResponse, RuntimeError} from './errors.js';

export function requestId(req,res,next) {
  const id = req.get('X-Request-Id');
  req.id = id && /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : randomUUID();
  res.set('X-Request-Id',req.id);
  next();
}
export function logger(req,res,next) {
  const start = performance.now();
  res.on('finish', () => console.log(req.id, req.method, res.statusCode, Math.round(performance.now()-start),'ms'));
  next();
}
export function notFound(req,res,next) { next(new NotFound('Tee')); }
export function errorMiddleware(isDev) {
  const format = makeErrorResponse({isDev});
  return function handle(err,req,res,next) {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.too.large') err = new RuntimeError(413,'Liiga suur keha');
    if (err.type === 'entity.parse.failed') err = new RuntimeError(400,'Vigane JSON');
    const result = format(err,{id:req.id});
    console.error(result.logEntry);
    res.status(result.code).json(result.body);
  };
}
