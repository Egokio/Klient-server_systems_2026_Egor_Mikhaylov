import {randomUUID} from 'node:crypto';
import {NotFound, makeErrorResponse, RuntimeError} from './errors.js';

export function requestId(req,res,next) {
  const id = req.get('X-Request-Id');
  req.id = id && /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : randomUUID();
  res.set('X-Request-Id',req.id);
  next();
}
export function logger(write=console.log) {
  return (req,res,next) => {
    const start = performance.now();
    res.on('finish', () => {
      const elapsed = (performance.now()-start).toFixed(1);
      write(req.method + ' ' + req.originalUrl + ' ' + res.statusCode + ' ' + elapsed + ' ms ' + req.id);
    });
    next();
  };
}
export function notFound(req,res) {
  res.status(404).json({err:'Tundmatu tee', route:req.originalUrl});
}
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
