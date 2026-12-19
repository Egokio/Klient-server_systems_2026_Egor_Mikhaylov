import express from 'express';
import {requestId, logger, notFound, errorMiddleware} from './middleware.js';
import {eventRoutes,orderRoutes} from './routes.js';
import {HERE} from './env.js';
import path from 'node:path';

export function createApp(store, options={}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(requestId);
  app.use(logger(options.log));
  app.use(express.json({limit:'10kb'}));
  app.use(express.static(path.join(HERE,'../public'),{index:'node.html'}));
  app.use('/api/events',eventRoutes(store));
  app.use('/api/orders',orderRoutes(store));
  app.get('/api/health',(req,res) => res.json({ok:true}));
  app.use(notFound);
  app.use(errorMiddleware(typeof options === 'boolean' ? options : options.isDev));
  return app;
}
