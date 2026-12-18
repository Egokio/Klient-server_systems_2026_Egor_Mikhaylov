const {inClause}=require('./conn')
// Testis kasutan ühe ühenduse tehingut, mille lõpus teen rollback.
async function fillForTest(db,n=2000){
  const rows=[]
  for(let i=0;i<n;i++){
    rows.push(['Etendus '+i,new Date(Date.UTC(2026,0,1+i%365)).toISOString().slice(0,10),i%70,i===0?1:2])
  }
  if(n) await db.execute('INSERT INTO event(name,starts_at,price,organizer_id,seat_count,venue_id) VALUES '+rows.map(()=>'(?,?,?,?,12,1)').join(','),rows.flat())
}
async function eventsN1(db,c){
  const [rows]=await db.execute('SELECT id,name FROM event ORDER BY id')
  c.count++
  for(const row of rows){
    const [r]=await db.execute('SELECT COUNT(*) AS n FROM seat WHERE event_id=?',[row.id])
    c.count++
    row.n=r[0].n
  }
  return rows
}
async function eventsJoin(db,c,inner=false){
  const join=inner?' JOIN ':' LEFT JOIN '
  const [rows]=await db.execute('SELECT e.id,e.name,COUNT(s.id) AS n FROM event e'+join+'seat s ON s.event_id=e.id GROUP BY e.id ORDER BY e.id')
  c.count++
  return rows
}
async function eventsTwoQueries(db,c){
  const [rows]=await db.execute('SELECT id,name FROM event ORDER BY id')
  const filter=inClause('event_id',rows.map(r=>r.id))
  const [counts]=await db.execute('SELECT event_id,COUNT(*) AS n FROM seat WHERE '+filter.sql+' GROUP BY event_id',filter.params)
  c.count+=2
  const map=new Map(counts.map(r=>[r.event_id,r.n]))
  return rows.map(r=>({...r,n:map.get(r.id)??0}))
}
async function bloat(db,id){
  const [rows]=await db.execute(`SELECT COUNT(*) counted,COUNT(o.id) rawOrders,COUNT(e.id) rawEvents,
    COUNT(DISTINCT o.id) orders,COUNT(DISTINCT e.id) events FROM users u
    LEFT JOIN orders o ON o.buyer_id=u.id LEFT JOIN event e ON e.organizer_id=u.id WHERE u.id=?`,[id])
  return rows[0]
}
const CHOICE={
  join:{fits:'üks seos',bad_for:'mitu loendit',queries:1},
  two_queries:{fits:'palju lapsi',bad_for:'väike tabel',queries:2},
  n_plus_1:{fits:'õppekatse',bad_for:'suur loend',queries:'N+1'}
}
function suggestStrategy({many=false}){return many?'two_queries':'join'}
module.exports={fillForTest,eventsN1,eventsJoin,eventsTwoQueries,bloat,CHOICE,suggestStrategy}
