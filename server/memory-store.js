// Õppeandmed. Ostja nime ega e-posti me siin ei salvesta.
export const sample = [
  {id:1,name:'Sügiskontsert',venue:'Tartu',start:'2030-10-04T19:00Z',price:20,seats:10,sold:7},
  {id:2,name:'Teatriõhtu',venue:'Narva',start:'2030-11-02T18:00Z',price:20,seats:20,sold:5},
  {id:3,name:'Improteater',venue:'Tartu',start:'2030-12-01T17:00Z',price:20,seats:12,sold:12},
  {id:4,name:'Jazz',venue:'Tallinn',start:'2031-01-02T16:00Z',price:30,seats:25,sold:5}
];
export function createCountingStore(seed=sample,apply=rows=>rows) {
  const rows = structuredClone(seed);
  const orders = [];
  const calls = {findById:0,addOrder:0,findAll:0};
  return {
    calls,
    findById(id) { calls.findById++; return rows.find(e=>e.id===id); },
    findAll(plan) { calls.findAll++; return apply(rows,plan); },
    change(id,values,replace) {
      const row = rows.find(e=>e.id===id);
      if (replace) delete row.note;
      return Object.assign(row,values);
    },
    addOrder(event,qty) {
      calls.addOrder++;
      const order = {id:orders.length+1,event,qty,cancelled:false};
      rows.find(e=>e.id===event).sold += qty;
      orders.push(order);
      return order;
    },
    order(id) { return orders.find(o=>o.id===id); },
    cancel(order) {
      rows.find(e=>e.id===order.event).sold -= order.qty;
      order.cancelled = true;
    }
  };
}
