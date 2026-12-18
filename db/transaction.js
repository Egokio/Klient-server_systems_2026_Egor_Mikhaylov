const ERROR_CODES={ER_DUP_ENTRY:409,ER_ROW_IS_REFERENCED_2:409,ER_NO_REFERENCED_ROW_2:422,
  ER_CHECK_CONSTRAINT_VIOLATED:422,ER_BAD_NULL_ERROR:422,ER_DATA_TOO_LONG:422,
  ER_LOCK_DEADLOCK:503,ER_LOCK_WAIT_TIMEOUT:503,ER_LOCK_NOWAIT:409}
function translateError(err){return ERROR_CODES[err.code]??500}
const TX_BEGIN='Kontrolli sisendit enne tehingut ja saada kiri pärast kinnitamist.'
function orderLocks(ids){return [...new Set(ids)].sort((a,b)=>a-b)}
async function retryOnDeadlock(work){
  for(let i=1;i<=3;i++){
    try{return await work()}
    catch(e){if(e.code!=='ER_LOCK_DEADLOCK'||i===3) throw e}
  }
}
async function buyMany(pool,{buyerId,seatIds}){
  const ids=orderLocks(seatIds)
  if(!ids.length || ids.length!==seatIds.length || !ids.every(id=>Number.isInteger(id)&&id>0)) return false
  return retryOnDeadlock(async()=>{
    const db=await pool.getConnection()
    try{
      await db.beginTransaction()
      for(const id of ids){
        const [seats]=await db.execute('SELECT id FROM seat WHERE id=? FOR UPDATE',[id])
        const [taken]=await db.execute('SELECT id FROM ticket WHERE seat_id=? FOR UPDATE',[id])
        const [held]=await db.execute('SELECT buyer_id FROM hold WHERE seat_id=? AND expires_at>NOW() FOR UPDATE',[id])
        if(!seats.length || taken.length || (held.length && held[0].buyer_id!==buyerId)){
          await db.rollback()
          return false
        }
      }
      const [order]=await db.execute('INSERT INTO orders(buyer_id) VALUES(?)',[buyerId])
      for(const id of ids){
        await db.execute('INSERT INTO ticket(seat_id,order_id) VALUES(?,?)',[id,order.insertId])
        await db.execute('DELETE FROM hold WHERE seat_id=?',[id])
      }
      await db.commit()
      return true
    }catch(e){
      await db.rollback()
      if(e.code==='ER_DUP_ENTRY') return false
      throw e
    }finally{db.release()}
  })
}
function buy(pool,{buyerId,seatId}){return buyMany(pool,{buyerId,seatIds:[seatId]})}
module.exports={buy,buyMany,orderLocks,retryOnDeadlock,ERROR_CODES,translateError,TX_BEGIN}
