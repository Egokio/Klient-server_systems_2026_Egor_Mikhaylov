import {Router} from 'express';
import {NotFound, Conflict, InvalidInput} from './errors.js';

export function createStore(events) {
  return {events:structuredClone(events), orders:[], nextId:1};
}
export function eventRoutes(store) {
  const router = Router();
  router.get('/', (req,res) => res.json(store.events));
  router.get('/popular', (req,res) => res.json(store.events.filter(e => e.sold >= e.seats/2)));
  router.get('/:id', (req,res) => {
    const item = store.events.find(e => String(e.id) === req.params.id);
    if (!item) throw new NotFound('Sündmus');
    res.json(item);
  });
  return router;
}
export function orderRoutes(store) {
  const router = Router();
  router.post('/', (req,res) => {
    const {event,qty} = req.body || {};
    if (!Number.isInteger(event) || event < 1) throw new InvalidInput('event');
    if (!Number.isInteger(qty) || qty < 1) throw new InvalidInput('qty');
    const item = store.events.find(e => e.id === event);
    if (!item) throw new NotFound('Sündmus');
    if (qty > item.seats-item.sold) throw new Conflict(item.seats-item.sold);
    const order = {id:store.nextId++, event, qty};
    store.orders.push(order);
    item.sold += qty;
    res.location('/api/orders/'+order.id).status(201).json(order);
  });
  router.get('/:id', (req,res) => {
    const order = store.orders.find(o => String(o.id) === req.params.id);
    if (!order) throw new NotFound('Ost');
    res.json(order);
  });
  router.delete('/:id', (req,res) => {
    const index = store.orders.findIndex(o => String(o.id) === req.params.id);
    if (index < 0) throw new NotFound('Ost');
    const [order] = store.orders.splice(index,1);
    store.events.find(e => e.id === order.event).sold -= order.qty;
    res.status(204).end();
  });
  return router;
}
