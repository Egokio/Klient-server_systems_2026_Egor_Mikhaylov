import {Router} from 'express';
import {NotFound, Conflict, InvalidInput, RuntimeError} from './errors.js';

export function createStore(events) {
  const rows = structuredClone(events);
  const orders = [];
  let nextId = 9001;
  return {
    async events(search='') {
      return rows.filter(row => row.name.toLowerCase().includes(search.toLowerCase()));
    },
    async event(id) { return rows.find(row=>row.id === id) || null; },
    async updateEvent(id, changes) {
      const row = rows.find(row=>row.id === id);
      if (row) Object.assign(row,changes);
      return row || null;
    },
    async orders() { return orders; },
    async addOrder({event,qty}) {
      const item = rows.find(row=>row.id === event);
      if (qty > item.seats - item.sold) throw new Conflict(item.seats-item.sold);
      item.sold += qty;
      const order = {id:nextId++, event, qty};
      orders.push(order);
      return order;
    },
    async removeOrder(id) {
      const index = orders.findIndex(order=>order.id === id);
      if (index < 0) return false;
      const [order] = orders.splice(index,1);
      rows.find(row=>row.id===order.event).sold -= order.qty;
      return true;
    }
  };
}
function itemId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    throw new RuntimeError(400,'Vigane tunnus');
  }
  return id;
}
export function eventRoutes(store) {
  const router = Router();
  router.get('/', async (req,res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    res.json(await store.events(search));
  });
  router.get('/popular', async (req,res) => {
    const rows = await store.events();
    res.json(rows.filter(row => row.sold >= row.seats*0.8));
  });
  router.get('/:id', async (req,res) => {
    const row = await store.event(itemId(req.params.id));
    if (!row) throw new NotFound('Sündmus');
    res.json(row);
  });
  router.patch('/:id', async (req,res) => {
    const {name, price} = req.body || {};
    const change = {};
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) throw new InvalidInput('name');
      change.name = name;
    }
    if (price !== undefined) {
      if (!Number.isFinite(price) || price < 0) throw new InvalidInput('price');
      change.price = price;
    }
    if (!Object.keys(change).length) throw new InvalidInput('name, price');
    const row = await store.updateEvent(itemId(req.params.id),change);
    if (!row) throw new NotFound('Sündmus');
    res.json(row);
  });
  return router;
}
export function orderRoutes(store) {
  const router = Router();
  router.post('/', async (req,res) => {
    const {event,qty} = req.body || {};
    if (!Number.isInteger(event) || event < 1) throw new InvalidInput('event');
    if (!Number.isInteger(qty) || qty < 1) throw new InvalidInput('qty');
    const item = await store.event(event);
    if (!item) throw new InvalidInput('event');
    if (qty > item.seats-item.sold) throw new Conflict(item.seats-item.sold);
    const order = await store.addOrder({event, qty});
    res.location('/api/orders/'+order.id).status(201).json(order);
  });
  router.get('/:id', async (req,res) => {
    const id = itemId(req.params.id);
    const order = (await store.orders()).find(o => o.id === id);
    if (!order) throw new NotFound('Ost');
    res.json(order);
  });
  router.delete('/:id', async (req,res) => {
    if (!await store.removeOrder(itemId(req.params.id))) throw new NotFound('Ost');
    res.status(204).end();
  });
  return router;
}
