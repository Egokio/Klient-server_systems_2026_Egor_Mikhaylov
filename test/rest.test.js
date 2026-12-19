import test from 'node:test';
import assert from 'node:assert/strict';
import {createEventService,serviceErrorHandler} from '../server/layers.js';
import {createCountingStore,sample} from '../server/memory-store.js';
import {applyPut,applyPatch,wrongMethod,ALLOWED} from '../server/rest.js';
import {createPlan,apply} from '../server/query.js';
import {validate,OrderSchema,ListQuery,EventChange,cleanText,zodFields} from '../server/validate.js';
import {CONTRACT,checkSchema,checkResponse,compareContracts,createMock} from '../server/contract.js';
import {baseUrl,corsOptions,isAllowed,suggestStyle} from '../server/connection.js';

const order = {event:1,qty:2,buyer:' Mari ',email:'mari@example.test'};
test('Üks ost ja kindel kell',()=>{
  const store = createCountingStore();
  const service = createEventService(store,{now:()=>0});
  service.buy(order);
  assert.deepEqual(store.calls,{findById:1,addOrder:1,findAll:0});
  assert.throws(()=>service.buy(order),{kind:'conflict'});
  assert.throws(()=>service.buy({...order,event:999}),{kind:'invalid'});
  const later = createEventService(store,{now:()=>Date.UTC(2040,0,1)});
  assert.throws(()=>later.buy({...order,event:2}),{kind:'conflict'});
  const error = new Error('proov');
  let passed;
  serviceErrorHandler(error,{}, {}, e=>{passed=e;});
  assert.equal(passed,error);
});
test('Asendamine ja muutmine',()=>{
  const old = {id:3,name:'Improteater',note:'vana'};
  const data = {name:'Uus',venue:'XX',price:20};
  const first = applyPut(old,data);
  assert.equal(first.note,undefined);
  assert.deepEqual(applyPut(first,data),first);
  assert.equal(applyPatch(old,{price:20}).note,'vana');
  assert.equal(wrongMethod(ALLOWED.seatmap).headers.Allow,'GET, HEAD, OPTIONS');
});
test('Plaan ja leheküljed',()=>{
  const plan = createPlan({page:'abc',per:'0'});
  assert.equal(plan.page,1);
  assert.equal(plan.per,20);
  assert.equal(createPlan({per:'1000000'}).per,100);
  assert.throws(()=>createPlan({min_price:'abc'}));
  assert.throws(()=>createPlan({min_price:'-1'}));
  assert.throws(()=>createPlan({sort:'password'}),e=>e.fields.sort.includes('price'));
  const page = apply(sample,createPlan({per:'2'}));
  assert.deepEqual([page.total,page.rows.length,page.pages],[4,2,2]);
  const sorted = apply([...sample].reverse(),createPlan({sort:'price'}));
  assert.deepEqual(sorted.rows.map(e=>e.id),[1,2,3,4]);
  const empty = apply(sample,createPlan({q:'puudub'}));
  assert.deepEqual([empty.total,empty.pages],[0,1]);
  assert.equal(apply(sample,createPlan({min_free:'10'})).total,2);
});
test('Skeem, kõik vead ja asendamine',()=>{
  const bad = OrderSchema.safeParse({event:-1,qty:0,buyer:'M',email:'x'});
  assert.deepEqual(Object.keys(zodFields(bad.error)),['event','qty','buyer','email']);
  for (const change of [{event:0},{event:1.2},{qty:'2'},{qty:0},{qty:11},{qty:1.5},
    {buyer:'M'},{buyer:'a'.repeat(101)},{email:'x'},{other:1}]) {
    assert.equal(OrderSchema.safeParse({...order,...change}).success,false);
  }
  const req = {body:order};
  validate(OrderSchema)(req,{},assert.ifError);
  assert.notEqual(req.body,order);
  assert.equal(req.body.buyer,'Mari');
  assert.equal(EventChange.safeParse({}).success,false);
  assert.equal(EventChange.safeParse({price:0}).success,true);
  assert.equal(cleanText('a\x01<\nb'),'a<\nb');
  assert.equal(ListQuery.parse({min_price:'12',other:'x'}).filters.min_price,12);
  assert.equal(ListQuery.safeParse({sort:'abc'}).success,false);
});
test('Leping ja neli muudatust',()=>{
  const order={id:1,event:1,qty:2,createdAt:'2030-10-04T11:00:00Z'};
  const mock=createMock(CONTRACT,{Order:order})('POST','/orders');
  assert.deepEqual(checkResponse(CONTRACT,'/orders','POST',mock.code,mock.body,mock.headers),[]);
  assert.equal(checkResponse(CONTRACT,'/orders','POST',mock.code,mock.body).length,1);
  assert.equal(checkSchema(CONTRACT,'Order',{}).length,4);
  assert.equal(checkSchema(CONTRACT,'Order',{...order,qty:null}).length,1);
  assert.deepEqual(checkSchema(CONTRACT,'Order',{...order,extra:'näide'}),
    ['lepingus puuduv väli: extra']);
  assert.equal(checkSchema(CONTRACT,'Order',{...order,qty:1.2}).length,1);
  const next=structuredClone(CONTRACT);
  delete next.schemas.NewOrder.fields.email;
  next.schemas.NewOrder.fields.discount='number';
  next.schemas.Order.fields.qty='string';
  next.schemas.Order.fields.label='string';
  const changes=compareContracts(CONTRACT,next);
  const kind=(schema,field)=>changes.find(c=>c.schema===schema && c.field===field).kind;
  assert.equal(kind('NewOrder','email'),'BREAKING');
  assert.equal(kind('NewOrder','discount'),'safe');
  assert.equal(kind('Order','qty'),'BREAKING');
  assert.equal(kind('Order','label'),'safe');
});
test('Ühendus ja stiil',()=>{
  const settings = corsOptions({CORS_ORIGINS:'http://localhost:3007'});
  assert.equal(isAllowed(settings,'http://localhost:3007'),true);
  assert.equal(isAllowed(settings,'http://localhost:3008'),false);
  assert.equal(isAllowed(settings,undefined),true);
  assert.equal(isAllowed(corsOptions(),'http://localhost:3007'),false);
  assert.equal(corsOptions({CORS_ORIGINS:'*'}).credentials,false);
  assert.equal(baseUrl(),'http://localhost:3000/api/v1');
  assert.equal(baseUrl({API_URL:'/api/v1',PORT:3007}),'/api/v1');
  assert.equal(suggestStyle({cache:true}),'REST');
  assert.equal(suggestStyle({internal:true}),'gRPC');
  assert.equal(suggestStyle({complex:true}),'GraphQL');
});
