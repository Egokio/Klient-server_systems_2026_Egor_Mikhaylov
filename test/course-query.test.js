import test from 'node:test';
import assert from 'node:assert/strict';
import {apply,createPlan,readPage,readSort} from '../server/query.js';
import {CONTRACT,checkSchema,checkResponse} from '../server/contract.js';
import {createApp} from '../server/c07.js';

const sample = [
  {id:2,name:'Kino',venue:'Tartu',price:18,seats:20,sold:15,start:'2030-10-10'},
  {id:1,name:'Jazz',venue:'Tallinn',price:24,seats:25,sold:5,start:'2030-10-03'}
];

test('Otsing koha järgi, vabad kohad ja lehekülje nihe',()=>{
  assert.deepEqual(readSort(),{field:'start',dir:1});
  assert.deepEqual(readPage({page:'3',per:'10'}),{page:3,per:10,offset:20});
  assert.deepEqual(apply(sample,createPlan({search:'tallinn',free_at_least:'15'})).rows.map(x=>x.id),[1]);
  assert.equal(apply(sample,createPlan({q:'Tartu',min_free:'6'})).total,0);
});

test('Lubatud brauser saab Location päise ja eelkontrolli aja',async t=>{
  const origin='http://localhost:5173';
  const server=createApp({CORS_ORIGINS:origin}).listen(0,'127.0.0.1');
  t.after(()=>server.close());
  await new Promise(resolve=>server.once('listening',resolve));
  const result=await fetch('http://127.0.0.1:'+server.address().port+'/api/v1/events',{
    method:'OPTIONS',headers:{Origin:origin}
  });
  assert.equal(result.status,204);
  assert.equal(result.headers.get('access-control-allow-origin'),origin);
  assert.equal(result.headers.get('access-control-expose-headers'),'Location');
  assert.equal(result.headers.get('access-control-max-age'),'600');
});

test('Käiva API nimekiri ja ost vastavad lepingule',async t=>{
  const server=createApp({}).listen(0,'127.0.0.1');
  t.after(()=>server.close());
  await new Promise(resolve=>server.once('listening',resolve));
  const base='http://127.0.0.1:'+server.address().port+'/api/v1';
  const list=await fetch(base+'/events');
  const body=await list.json();
  assert.deepEqual(checkResponse(CONTRACT,'/events','GET',list.status,body,list.headers),[]);
  assert.deepEqual(checkSchema(CONTRACT,'Event',body.rows[0]),[]);
  const order=await fetch(base+'/orders',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event:1,qty:1,buyer:'Mari',email:'mari@example.test'})
  });
  assert.equal(order.status,201);
  assert.deepEqual(checkResponse(CONTRACT,'/orders','POST',order.status,await order.json(),order.headers),[]);
});
