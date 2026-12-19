const test=require('node:test')
const assert=require('node:assert/strict')
const {migrate,seed}=require('../db/migrations')
const {makePool,readEvent,buildOrderBy,inClause,updateResult}=require('../db/conn')
const {createEventRepo}=require('../db/repo')
const r=require('../db/relations')
const tx=require('../db/transaction')
const p=require('../db/performance')
const wait=require('node:timers/promises').setTimeout
async function timed(name,fn){
  const t=performance.now()
  const result=await fn()
  console.log(name,(performance.now()-t).toFixed(2),'ms')
  return result
}
test('C09 eraldi tühi õppebaas',{skip:process.env.C09_TEST!=='yes'},async t=>{
  const pool=makePool()
  t.after(()=>pool.end())
  const [tables]=await pool.query('SHOW TABLES')
  assert.equal(tables.length,0,'Vajan tühja õppebaasi')
  assert.deepEqual(await migrate(pool),[1,2])
  assert.deepEqual(await migrate(pool),[])
  async function count(sql){return (await pool.query(sql))[0][0].n}
  for(let pass=1;pass<=3;pass++){
    await seed(pool)
    assert.equal(await count('SELECT COUNT(*) n FROM seat'),12)
    if(pass!==2) continue
    await pool.query('DELETE FROM seat WHERE event_id=1 AND row_no=3')
    assert.equal(await count('SELECT COUNT(*) n FROM seat'),8)
  }
  const [seats]=await pool.query('SELECT id FROM seat ORDER BY id')
  const ids=seats.map(s=>s.id)
  const db=await pool.getConnection()
  async function check(sql,code){
    await assert.rejects(db.query(sql),e=>{
      console.log(e.code,tx.translateError(e))
      return e.code===code
    })
  }
  try{
    await db.beginTransaction()
    await check('INSERT INTO users(email) SELECT email FROM users WHERE id=1','ER_DUP_ENTRY')
    await check('UPDATE event SET venue_id=999 WHERE id=1','ER_NO_REFERENCED_ROW_2')
    await check('UPDATE event SET seat_count=0 WHERE id=1','ER_CHECK_CONSTRAINT_VIOLATED')
    await check('UPDATE event SET price=-1 WHERE id=1','ER_CHECK_CONSTRAINT_VIOLATED')
    await check('UPDATE event SET name=NULL WHERE id=1','ER_BAD_NULL_ERROR')
    await check('UPDATE event SET name=REPEAT(1,101) WHERE id=1','ER_DATA_TOO_LONG')
    await check('DELETE FROM users WHERE id=1','ER_ROW_IS_REFERENCED_2')
    await check('DELETE FROM venue WHERE id=1','ER_ROW_IS_REFERENCED_2')
    await db.query('INSERT INTO hold VALUES(1,2,NOW())')
    await db.query('DELETE FROM users WHERE id=2')
    assert.equal((await db.query('SELECT * FROM hold'))[0].length,0)
    await db.query('INSERT INTO hold VALUES(1,1,NOW())')
    await db.query('DELETE FROM event WHERE id=1')
    for(const sql of ['SELECT * FROM seat','SELECT * FROM hold']) assert.equal((await db.query(sql))[0].length,0)
  }finally{await db.rollback();db.release()}
  await timed('kogum',()=>Promise.all(Array.from({length:8},()=>pool.execute('SELECT SLEEP(0.15)'))))
  const result=await pool.execute('UPDATE event SET price=24 WHERE id=1')
  console.log('execute',result.length,result[0].affectedRows,result[0].changedRows)
  assert.equal(updateResult(result[0]).existing,true)
  assert.throws(()=>buildOrderBy('puudub'))
  assert.equal(inClause('id',[]).sql,'1 = 0')
  const repo=createEventRepo(pool)
  const event=await repo.findById(1)
  assert.equal(typeof (await readEvent(pool,1)).price,'string')
  assert.equal(event.price,24)
  assert.equal(await repo.findById(999999),null)
  assert.equal(await repo.update(999999,{price:1}),null)
  const copy=await repo.add({...event,name:"O'Neili õhtu"})
  assert.deepEqual(await repo.update(copy.id,{price:24,other:1}),copy)
  assert.equal((await repo.findAll({q:"O'Neil"})).length,1)
  assert.equal(await repo.readTotal({q:"O'Neil"}),1)
  assert.equal(await repo.remove(copy.id),true)
  assert.equal(await repo.remove(copy.id),false)
  for(const n of [10,100,2000]){
    const conn=await pool.getConnection()
    try{
      await conn.beginTransaction()
      await r.fillForTest(conn,n)
      let first
      for(const fn of [r.eventsN1,r.eventsJoin,r.eventsTwoQueries]){
        const c={count:0}
        const rows=await timed(n+' '+fn.name,()=>fn(conn,c))
        console.log(rows.length,c.count)
        if(first) assert.deepEqual(rows,first)
        else first=rows
      }
      if(n===2000){
        assert.equal((await r.eventsJoin(conn,{count:0},true)).length,1)
        await conn.query('INSERT INTO orders(buyer_id) VALUES(1),(1),(1)')
        console.log(await r.bloat(conn,1))
        await performanceTest(conn)
      }
    }finally{await conn.rollback();conn.release()}
  }
  const buy=()=>tx.buy(pool,{seatId:ids[0],buyerId:2})
  const results=await Promise.all(Array.from({length:100},buy))
  assert.equal(results.filter(Boolean).length,1)
  assert.equal(await count('SELECT COUNT(*) n FROM ticket'),1)
  const lock=await pool.getConnection()
  try{
    await checkSales(lock)
    await lock.beginTransaction()
    await lock.execute('SELECT id FROM seat WHERE id=? FOR UPDATE',[ids[1]])
    await timed('lukk',async()=>{
      const second=tx.buy(pool,{seatId:ids[1],buyerId:2})
      await wait(300)
      await lock.commit()
      assert.equal(await second,true)
    })
  }finally{await lock.rollback();lock.release()}
  async function deadlocks(){
    try{return await count("SELECT COUNT AS n FROM information_schema.innodb_metrics WHERE NAME='lock_deadlocks'")}
    catch(e){
      if(e.errno!==1227) throw e
      return 'Puudub lugemisõigus'
    }
  }
  console.log('enne',await deadlocks())
  const pairs=[]
  for(let i=2;i<12;i+=2){
    const pair=ids.slice(i,i+2)
    for(const seatIds of [pair,[...pair].reverse()]) pairs.push(tx.buyMany(pool,{buyerId:2,seatIds}))
  }
  assert.equal((await Promise.all(pairs)).filter(Boolean).length,5)
  console.log('pärast',await deadlocks())
  assert.equal(await count('SELECT COUNT(*) n FROM ticket'),12)
})
async function checkSales(db){
  await db.beginTransaction()
  try{
    await assert.rejects(db.query('INSERT INTO ticket(seat_id,order_id) SELECT seat_id,order_id FROM ticket'),{code:'ER_DUP_ENTRY'})
    for(const sql of ['DELETE FROM users WHERE id=2','DELETE FROM seat WHERE id=1','DELETE FROM orders WHERE buyer_id=2']){
      await assert.rejects(db.query(sql),{code:'ER_ROW_IS_REFERENCED_2'})
    }
  }finally{await db.rollback()}
}
async function performanceTest(db){
  const start='2026-03-01'
  for(const [name,args] of Object.entries({text:['%kontsert%'],range:['2026-12-01'],price:[],year:[2026],month:[3],march:[start,'2026-04-01'],exact:[start],day:[start]})){
    console.log(name,JSON.stringify(await p.indexUsed(db,name,args)))
  }
  const all=await timed('mälus',()=>p.listWRONG(db,{search:'Etendus'}))
  const page=await timed('baasis',()=>p.list(db,{search:'Etendus'}))
  assert.deepEqual(all,page)
  const last=page.rows.at(-1)
  const nextQuery=p.cursorQuery({afterStart:last.starts_at,afterId:last.id,per:10})
  const [next]=await db.execute(nextQuery.sql,nextQuery.param)
  assert.equal(new Set([...page.rows,...next].map(e=>e.id)).size,20)
  const [rows]=await timed('koos',()=>db.query(p.COMBINED_QUERY))
  const [[total]]=await db.query('SELECT COUNT(*) AS n FROM event')
  const [[upcoming]]=await db.query('SELECT COUNT(*) AS n FROM event WHERE starts_at > NOW()')
  const [[seats]]=await db.query('SELECT COALESCE(SUM(seat_count), 0) AS n FROM event')
  assert.equal(Number(rows[0].events),Number(total.n))
  assert.equal(Number(rows[0].upcoming),Number(upcoming.n))
  assert.equal(Number(rows[0].past)+Number(rows[0].upcoming),Number(total.n))
  assert.equal(Number(rows[0].seats),Number(seats.n))
}
