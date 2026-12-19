import {fileURLToPath} from 'node:url';
import express from 'express';
import {createEventService,createEventsController,errorShape,ServiceError} from './layers.js';
import {createCountingStore,sample} from './memory-store.js';
import {apply} from './query.js';
import {ROUTE_PATHS as ROUTES,ALLOWED,wrongMethod,versioned} from './rest.js';
import {OrderSchema,EventPut,EventChange,ListQuery,validate,ERROR_CODES,serviceErrorHandler} from './validate.js';
import {baseUrl,corsOptions,isAllowed} from './connection.js';

export function createApp(env=process.env) {
  const app = express();
  const options = corsOptions(env);
  const store = createCountingStore(sample,apply);
  const c = createEventsController(createEventService(store));
  const api = express.Router();
  app.disable('x-powered-by');
  app.use((req,res,next)=>{
    const origin = req.get('Origin');
    res.vary('Origin');
    if (origin && isAllowed(options,origin)) {
      res.set('Access-Control-Allow-Origin',origin);
      res.set('Access-Control-Allow-Credentials','true');
      res.set('Access-Control-Allow-Headers','Content-Type');
      res.set('Access-Control-Allow-Methods',options.methods.join(', '));
      res.set('Access-Control-Expose-Headers',options.exposedHeaders.join(', '));
      if (req.method==='OPTIONS') res.set('Access-Control-Max-Age',String(options.maxAge));
    }
    next();
  });
  app.get('/settings',(req,res)=>res.json({base:baseUrl(env)}));
  app.use(express.static(fileURLToPath(new URL('../public/',import.meta.url)),{index:'rest.html'}));
  app.use(express.json({limit:'10kb'}));
  api.use((req,res,next)=>{
    res.set('Cache-Control',req.path.startsWith('/orders') ? 'no-store' : 'no-cache');
    next();
  });
  api.get(ROUTES.events,validate(ListQuery,'query'),c.list);
  api.get(ROUTES.event,c.event);
  api.get(ROUTES.seatmap,c.seatmap);
  api.put(ROUTES.event,validate(EventPut),c.change);
  api.patch(ROUTES.event,validate(EventChange),c.change);
  api.post(ROUTES.orders,validate(OrderSchema),c.buy);
  api.get(ROUTES.order,c.order);
  api.post(ROUTES.cancellation,c.cancel);
  for (const [name,path] of Object.entries(ROUTES)) {
    api.options(path,(req,res)=>res.set('Allow',ALLOWED[name].join(', ')).status(204).end());
    api.all(path,(req,res)=>{
      const result = wrongMethod(ALLOWED[name]);
      res.set(result.headers).status(result.status).json(errorShape('Meetod ei sobi','method'));
    });
  }
  app.use(versioned(''),api);
  app.use((req,res,next)=>next(new ServiceError('not_found','Tundmatu tee')));
  app.use(serviceErrorHandler());
  app.use((error,req,res,next)=>{
    if (res.headersSent) return next(error);
    if (error.type==='entity.parse.failed') return res.status(ERROR_CODES.bad_json).json(errorShape('Vigane JSON','bad_json'));
    if (error.type==='entity.too.large') return res.status(413).json(errorShape('Liiga suur keha','too_large'));
    res.status(500).json(errorShape('Serveri viga','internal'));
  });
  return app;
}
if (import.meta.main) createApp().listen(Number(process.env.PORT || 3000),'127.0.0.1');
