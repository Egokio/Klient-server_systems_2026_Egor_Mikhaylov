export class ServiceError extends Error {
  constructor(kind,message,fields={}) {
    super(message);
    this.kind = kind;
    this.fields = fields;
  }
}
export const KIND_TO_CODE = {not_found:404, conflict:409, invalid:422, unauthenticated:401, forbidden:403};
export function errorShape(err,code,fields={}) { return {err,code,fields}; }
export function serviceErrorHandler(err,req,res,next) {
  if (!(err instanceof ServiceError) || !Object.hasOwn(KIND_TO_CODE,err.kind)) return next(err);
  res.status(KIND_TO_CODE[err.kind]).json(errorShape(err.message,err.kind,err.fields));
}

export function createEventService(store,{now=Date.now}={}) {
  function event(id) {
    const row = store.findById(id);
    if (!row) throw new ServiceError('not_found','Sündmust ei leitud');
    return row;
  }
  function buy({event:id,qty}) {
    if (!Number.isInteger(qty) || qty < 1) throw new ServiceError('invalid','Vigane kogus');
    const row = store.findById(id);
    if (!row) throw new ServiceError('invalid','Vigane sündmus',{event:'Ei leitud'});
    if (Date.parse(row.start) <= now()) throw new ServiceError('conflict','Sündmus on alanud');
    if (row.seats-row.sold < qty) throw new ServiceError('conflict','Kohti ei jätku');
    return store.addOrder(id,qty);
  }
  function change(id,values,user,replace) {
    if (!user) throw new ServiceError('unauthenticated','Logi sisse');
    if (user.role !== 'organiser') throw new ServiceError('forbidden','Muutmisõigus puudub');
    event(id);
    return store.change(id,values,replace);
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
    const row = event(id);
    return {seats:row.seats,free:row.seats-row.sold};
  }
  return {event, buy, change, order, cancel, seatmap, list:plan=>store.findAll(plan)};
}

export function createEventsController(service) {
  return {
    list(req,res) { res.json(service.list(req.plan)); },
    event(req,res) { res.json(service.event(Number(req.params.id))); },
    seatmap(req,res) { res.json(service.seatmap(Number(req.params.id))); },
    change(req,res) { res.json(service.change(Number(req.params.id),req.body,req.user,req.method==='PUT')); },
    buy(req,res) {
      const order = service.buy(req.body);
      res.location(req.baseUrl+'/orders/'+order.id).status(201).json(order);
    },
    order(req,res) { res.json(service.order(Number(req.params.id))); },
    cancel(req,res) { service.cancel(Number(req.params.id)); res.status(204).end(); }
  };
}
