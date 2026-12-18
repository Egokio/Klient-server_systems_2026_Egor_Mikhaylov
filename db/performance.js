async function listWRONG(db,start,limit=10){
  const [rows]=await db.execute('SELECT * FROM event')
  return rows.filter(r=>r.starts_at>=start).sort((a,b)=>a.starts_at.localeCompare(b.starts_at)||a.id-b.id).slice(0,limit)
}
function cursorQuery({start,after,limit=10}){
  let sql='SELECT * FROM event WHERE starts_at>=?'
  const params=[start]
  if(after){
    sql+=' AND (starts_at>? OR (starts_at=? AND id>?))'
    params.push(after.starts_at,after.starts_at,after.id)
  }
  return {sql:sql+' ORDER BY starts_at,id LIMIT ?',params:[...params,String(limit)]}
}
async function list(db,start,limit=10,after){
  const q=cursorQuery({start,limit,after})
  const [rows]=await db.execute(q.sql,q.params)
  return rows
}
function indexHelps(index,fields){return fields.length>0 && fields.every((field,i)=>index[i]===field)}
const plans={
  text:'SELECT id FROM event WHERE name LIKE ?',
  range:'SELECT id FROM event WHERE starts_at>? ORDER BY starts_at',
  price:'SELECT id FROM event ORDER BY price LIMIT 10',
  year:'SELECT id FROM event WHERE YEAR(starts_at)=?',
  month:'SELECT id FROM event WHERE MONTH(starts_at)=?',
  march:'SELECT id FROM event WHERE starts_at>=? AND starts_at<?',
  exact:'SELECT id FROM event WHERE starts_at=?',
  day:'SELECT id FROM event WHERE DATE(starts_at)=?'
}
function explainPlan(row){
  return {type:row.type,key:row.key,rows:row.rows,Extra:row.Extra,used:!!row.key && ['const','ref','eq_ref','range'].includes(row.type)}
}
async function indexUsed(db,name,params=[]){
  if(!Object.hasOwn(plans,name)) throw Error('Tundmatu päring')
  const [rows]=await db.execute('EXPLAIN '+plans[name],params)
  return explainPlan(rows[0])
}
const COMBINED_QUERY=`SELECT SUM(CASE WHEN price<20 THEN 1 ELSE 0 END) cheap,
  SUM(CASE WHEN price>=20 AND price<40 THEN 1 ELSE 0 END) medium,
  SUM(CASE WHEN price>=40 THEN 1 ELSE 0 END) expensive FROM event`
module.exports={listWRONG,list,cursorQuery,indexHelps,indexUsed,COMBINED_QUERY,explainPlan}
