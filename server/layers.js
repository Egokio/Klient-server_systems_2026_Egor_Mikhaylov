export class ServiceError extends Error {
  constructor(kind,message,fields={}) {
    super(message);
    this.name='ServiceError';
    this.kind=kind;
    this.fields=fields;
    this.detail=fields;
  }
}
export const KIND_TO_CODE = {not_found:404,conflict:409,invalid:422,unauthenticated:401,forbidden:403};
export function errorShape(err,code,fields={}) { return {err,code,fields}; }
export function serviceErrorHandler(err,req,res,next) {
  if (arguments.length===0) return serviceErrorHandler;
  if (!(err instanceof ServiceError) || !Object.hasOwn(KIND_TO_CODE,err.kind)) return next(err);
  const body=errorShape(err.message,err.kind,err.fields);
  if (Object.keys(err.detail).length) body.detail=err.detail;
  return res.status(KIND_TO_CODE[err.kind]).json(body);
}

function map(value,fn) {
  return typeof value?.then==='function' ? value.then(fn) : fn(value);
}

export function createEventService(store,{now=Date.now}={}) {
  function event(id) {
    return map(store.findById(id),row=>{
      if (!row) throw new ServiceError('not_found','Sündmust ei leitud');
      return row;
    });
  }
  function buy(input,count) {
    const {event:id,qty} = typeof input==='object' ? input : {event:input,qty:count};
    if (!Number.isInteger(qty) || qty < 1) throw new ServiceError('invalid','Vigane kogus');
    return map(store.findById(id),row=>{
      if (!row) throw new ServiceError('invalid','Vigane sündmus',{event:'Ei leitud'});
      if (Date.parse(row.start) <= now()) throw new ServiceError('conflict','Sündmus on alanud');
      if (row.seats-row.sold < qty) throw new ServiceError('conflict','Kohti ei jätku');
      return store.update ? store.addOrder({event:id,qty}) : store.addOrder(id,qty);
    });
  }
  function change(id,values,user,replace) {
    if (!user) throw new ServiceError('unauthenticated','Logi sisse');
    if (!['organizer','organiser'].includes(user.role)) throw new ServiceError('forbidden','Muutmisõigus puudub');
    return map(event(id),()=>store.change ? store.change(id,values,replace) : store.update(id,values));
  }
  function order(id) {
    const item = store.order(id);
    if (!item) throw new ServiceError('not_found','Ostu ei leitud');
    return item;
  }
  function cancel(id) {
    const item = order(id);
    if (item.cancelled) throw new ServiceError('conflict','Ost on juba tühistatud');
    store.cancel(item);
  }
  function seatmap(id) {
    return map(event(id),row=>({seats:row.seats,free:row.seats-row.sold}));
  }
  return {event,one:event,buy,change,update:change,order,cancel,seatmap,list:plan=>store.findAll(plan)};
}

export function createEventsController(service) {
  return {
    list(req,res) { return map(service.list(req.plan ?? req.query),body=>res.json(body)); },
    event(req,res) { return map(service.event(Number(req.params.id)),body=>res.json(body)); },
    seatmap(req,res) { return map(service.seatmap(Number(req.params.id)),body=>res.json(body)); },
    change(req,res) { return map(service.change(Number(req.params.id),req.body,req.user,req.method==='PUT'),body=>res.json(body)); },
    buy(req,res) {
      const input={...req.body,event:req.body.event ?? Number(req.params?.id)};
      return map(service.buy(input),order=>{
        const {id,event,qty,createdAt=new Date().toISOString()}=order;
        return res.location((req.baseUrl || '/api')+'/orders/'+id).status(201).json({id,event,qty,createdAt});
      });
    },
    order(req,res) { return res.json(service.order(Number(req.params.id))); },
    cancel(req,res) { service.cancel(Number(req.params.id)); return res.status(204).end(); }
  };
}
