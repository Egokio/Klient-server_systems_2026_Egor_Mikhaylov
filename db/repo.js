const {buildOrderBy,makePool}=require('./conn')
const select='SELECT e.*,v.name AS venue FROM event e JOIN venue v ON e.venue_id=v.id '
function rowToEvent(r){
  return {id:r.id,name:r.name,startsAt:r.starts_at,seatCount:r.seat_count,price:Number(r.price),venue:r.venue,venueId:r.venue_id,organizerId:r.organizer_id}
}
function createEventRepo(pool){
  async function findById(id){
    const [rows]=await pool.execute(select+'WHERE e.id=?',[id])
    return rows.length?rowToEvent(rows[0]):null
  }
  async function findAll({q='',sort,direction,page=1,per=10}={}){
    const sql=select+'WHERE e.name LIKE ? '+buildOrderBy(sort,direction,true)+' LIMIT ? OFFSET ?'
    const [rows]=await pool.execute(sql,['%'+q+'%',String(per),String((page-1)*per)])
    return rows.map(rowToEvent)
  }
  async function readTotal({q=''}={}){
    const [rows]=await pool.execute('SELECT COUNT(*) AS n FROM event WHERE name LIKE ?',['%'+q+'%'])
    return rows[0].n
  }
  async function add(e){
    const [t]=await pool.execute('INSERT INTO event(name,starts_at,price,seat_count,venue_id,organizer_id) VALUES(?,?,?,?,?,?)',
      [e.name,e.startsAt,e.price,e.seatCount,e.venueId,e.organizerId])
    return findById(t.insertId)
  }
  async function update(id,change){
    const fields={name:'name',price:'price',startsAt:'starts_at',venueId:'venue_id',seatCount:'seat_count'}
    const keys=Object.keys(fields).filter(k=>Object.hasOwn(change,k))
    if(keys.length){
      const set=keys.map(k=>fields[k]+'=?').join(',')
      await pool.execute('UPDATE event SET '+set+' WHERE id=?',[...keys.map(k=>change[k]),id])
    }
    return findById(id)
  }
  async function remove(id){
    const [t]=await pool.execute('DELETE FROM event WHERE id=?',[id])
    return t.affectedRows===1
  }
  return {findById,findAll,readTotal,add,update,remove}
}
module.exports={createEventRepo,rowToEvent}
if(require.main===module){
  const app=require('express')()
  const repo=createEventRepo(makePool())
  app.get('/events',async(req,res)=>{
    const q=typeof req.query.q==='string'?req.query.q:''
    res.json({total:await repo.readTotal({q}),rows:await repo.findAll({q})})
  })
  app.listen(3009,'127.0.0.1')
}
