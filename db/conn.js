const mysql=require('mysql2/promise')
function readSettings(env=process.env){
  if(!env.DB_PASSWORD) throw Error('DB_PASSWORD puudub')
  return {host:'127.0.0.1',port:Number(env.DB_PORT||3309),database:env.DB_NAME||'piletikassa',
    serverPublicKey:env.DB_PUBLIC_KEY ? require('node:fs').readFileSync(env.DB_PUBLIC_KEY,'utf8') : undefined,
    user:env.DB_USER||'oppe',password:env.DB_PASSWORD,connectionLimit:4}
}
function makePool(settings=readSettings()){
  return mysql.createPool({...settings,waitForConnections:true,queueLimit:150,dateStrings:true})
}
async function readEvent(pool,id){
  const [rows]=await pool.execute('SELECT * FROM event WHERE id=?',[id])
  return rows[0]??null
}
const SORTABLE={name:'e.name',price:'e.price',startsAt:'e.starts_at',id:'e.id'}
function buildOrderBy(field='startsAt',direction='asc'){
  if(!Object.hasOwn(SORTABLE,field)) throw Error('Vigane väli')
  return ' ORDER BY '+SORTABLE[field]+(direction==='desc'?' DESC':' ASC')+', e.id'
}
function inClause(col,vals){
  if(!['event_id','id','seat_id'].includes(col)) throw Error('Vigane veerg')
  return {sql:vals.length ? col+' IN ('+vals.map(()=>'?').join(',')+')':'1 = 0',params:vals}
}
function updateResult(t){
  return {status:t.affectedRows?200:404,changed:t.changedRows>0}
}
module.exports={readSettings,makePool,readEvent,SORTABLE,buildOrderBy,inClause,updateResult}
