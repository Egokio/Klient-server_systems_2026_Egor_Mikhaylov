const MIGRATIONS = [
  {v:1,name:'Piletikassa',async up(db){
    await db.query('CREATE TABLE IF NOT EXISTS users(id INT PRIMARY KEY AUTO_INCREMENT,email VARCHAR(150) NOT NULL UNIQUE)')
    await db.query('CREATE TABLE IF NOT EXISTS venue(id INT PRIMARY KEY AUTO_INCREMENT,name VARCHAR(100) NOT NULL UNIQUE)')
    await db.query(`CREATE TABLE IF NOT EXISTS event(
      id INT PRIMARY KEY AUTO_INCREMENT,name VARCHAR(100) NOT NULL,
      starts_at DATETIME NOT NULL,price DECIMAL(8,2) NOT NULL CHECK(price>=0),
      seat_count INT NOT NULL CHECK(seat_count>0),venue_id INT NOT NULL,organizer_id INT NOT NULL,
      FOREIGN KEY(venue_id) REFERENCES venue(id) ON DELETE RESTRICT,
      FOREIGN KEY(organizer_id) REFERENCES users(id) ON DELETE RESTRICT,
      INDEX ix_event_starts_at(starts_at))`)
    await db.query(`CREATE TABLE IF NOT EXISTS seat(
      id INT PRIMARY KEY AUTO_INCREMENT,event_id INT NOT NULL,row_no INT NOT NULL,place INT NOT NULL,
      UNIQUE(event_id,row_no,place), FOREIGN KEY(event_id) REFERENCES event(id) ON DELETE CASCADE)`)
    await db.query(`CREATE TABLE IF NOT EXISTS orders(id INT PRIMARY KEY AUTO_INCREMENT,buyer_id INT NOT NULL,
      FOREIGN KEY(buyer_id) REFERENCES users(id) ON DELETE RESTRICT)`)
    await db.query(`CREATE TABLE IF NOT EXISTS ticket(id INT PRIMARY KEY AUTO_INCREMENT,seat_id INT NOT NULL,
      order_id INT NOT NULL, UNIQUE KEY uq_ticket_seat(seat_id),
      FOREIGN KEY(seat_id) REFERENCES seat(id) ON DELETE RESTRICT,
      FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE RESTRICT)`)
  }},
  {v:2,name:'Koha hoid',async up(db){
    await db.query(`CREATE TABLE IF NOT EXISTS hold(seat_id INT PRIMARY KEY,buyer_id INT NOT NULL,expires_at DATETIME NOT NULL,
      FOREIGN KEY(seat_id) REFERENCES seat(id) ON DELETE CASCADE,
      FOREIGN KEY(buyer_id) REFERENCES users(id) ON DELETE CASCADE)`)
  }}
]
async function migrate(db){
  await db.query('CREATE TABLE IF NOT EXISTS migrations(v INT PRIMARY KEY,name VARCHAR(100))')
  const [rows]=await db.query('SELECT v FROM migrations')
  const done=[]
  for(const step of MIGRATIONS){
    if(rows.some(r=>r.v===step.v)) continue
    await step.up(db)
    await db.execute('INSERT INTO migrations VALUES(?,?)',[step.v,step.name])
    done.push(step.v)
  }
  return done
}
async function seed(db){
  await db.execute('INSERT INTO users VALUES(1,?),(2,?) ON DUPLICATE KEY UPDATE email=users.email',['organizer@piletikassa.ee','ostja@example.test'])
  await db.execute('INSERT INTO venue VALUES(1,?) ON DUPLICATE KEY UPDATE name=venue.name',['Tartu'])
  await db.execute('INSERT INTO event VALUES(1,?,?,24,12,1,1) ON DUPLICATE KEY UPDATE name=event.name',['Kevadkontsert','2026-03-10 19:00:00'])
  for(let row=1;row<=3;row++){
    for(let place=1;place<=4;place++){
      await db.execute('INSERT INTO seat(event_id,row_no,place) VALUES(1,?,?) ON DUPLICATE KEY UPDATE place=seat.place',[row,place])
    }
  }
}
module.exports={MIGRATIONS,migrate,seed}
