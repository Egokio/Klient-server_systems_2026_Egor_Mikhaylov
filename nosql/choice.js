const { makeClient, safeEquals } = require('./mongo')

const INTERFACE = ['findById', 'findAll', 'readTotal', 'add', 'update', 'remove']
function backendFits(repo) {
  const missing = INTERFACE.filter(name => typeof repo?.[name] !== 'function')
  return { fits: missing.length === 0, missing }
}

const PORTABLE = {
  yes: ['CRUD', 'leheküljed', 'valideerimine', 'teenuse meetodid'],
  no: ['JOIN', 'reaalajakuulaja', 'koondamise süntaks', 'tehingu ulatus', 'skeemipiirangud']
}
const CRITERIA = [
  { question: 'Kas ost nõuab ranget kooskõla?', sql: 'Tehing ja piirang', mongo: 'Atomaarne dokument või tehing', firestore: 'Dokumenditehing' },
  { question: 'Kas on vaja keerukat aruande koostamist?', sql: 'JOIN ja GROUP BY', mongo: 'Koondamiskonveier', firestore: 'EI OSKA keerulist ühendamist' },
  { question: 'Kas kasutaja vajab otse reaalajavaadet?', sql: 'Lisa serverivoog', mongo: 'Serveri muutusvoog', firestore: 'Kliendi kuulaja' },
  { question: 'Kas dokumendi kuju muutub sageli?', sql: 'Skeemi migratsioon', mongo: 'BSON ja valikuline skeem', firestore: 'Dokumendid võivad erineda' },
  { question: 'Kas kulusid saab ette hinnata?', sql: 'Serveri ja salvestuse kulu', mongo: 'Klastri ja mahu kulu', firestore: 'Lugemiste ja kirjutamiste arv' }
]

function advise({ strictConsistency, reports, realtime, shapeStable = true }) {
  if (strictConsistency) return 'SQL'
  if (reports && !shapeStable) return 'MongoDB'
  if (reports) return 'SQL'
  if (realtime) return 'Firestore'
  return shapeStable ? 'SQL' : 'MongoDB'
}

function hybridOk({ sources, syncOneWay }) {
  if (sources !== 1) return { ok: false, reason: 'Eraldi algallikad lähevad lahku.' }
  if (!syncOneWay) return { ok: false, reason: 'Tagasisuunas ei tohi tekkinud koopiat muuta.' }
  return { ok: true, reason: 'Üks algallikas toidab tuletatud vaadet.' }
}
const MIGRATION_STEPS = [
  'tee varukoopia', 'teisenda koopia', 'võrdle tulemusi',
  'lopeta vanasse kirjutamine ja jäta vana ALLES', 'kustuta vana alles pärast kontrolli'
]

function toRecord(value) {
  if (!value) return null
  return {
    id: String(value._id),
    name: value.name,
    price: Number(value.price),
    starts_at: value.startsAt instanceof Date ? value.startsAt.toISOString() : value.startsAt ?? null,
    seat_count: value.seatCount,
    venue: value.venue ?? null
  }
}

function toDocument(data) {
  const names = { name: 'name', price: 'price', starts_at: 'startsAt', seat_count: 'seatCount', venue: 'venue' }
  const doc = {}
  for (const [field, stored] of Object.entries(names)) {
    if (Object.hasOwn(data, field)) doc[stored] = data[field]
  }
  if (typeof doc.startsAt === 'string') {
    const date = new Date(doc.startsAt)
    if (!Number.isFinite(date.getTime())) throw new RangeError('Vigane kuupäev.')
    doc.startsAt = date
  }
  return doc
}

function mongoBackend(db) {
  const events = db.collection('events')
  function filter(search) {
    if (typeof search !== 'string' || search.length > 100) throw new RangeError('Vigane otsing.')
    return search ? { name: new RegExp(RegExp.escape(search), 'i') } : {}
  }
  async function findById(id) {
    return toRecord(await events.findOne({ _id: safeEquals(id) }))
  }
  return {
    findById,
    async findAll({ search = '', sort = 'starts_at', dir = 'ASC', page = 1, per = 10 } = {}) {
      if (!Number.isSafeInteger(page) || !Number.isSafeInteger(per) || page < 1 || per < 1 || per > 200
        || !Number.isSafeInteger((page - 1) * per)) throw new RangeError('Vigane lehekülg.')
      const orderFields = { name: 'name', starts_at: 'startsAt', price: 'price', seat_count: 'seatCount' }
      const column = Object.hasOwn(orderFields, sort) ? orderFields[sort] : 'startsAt'
      const rows = await events.find(filter(search)).sort({ [column]: dir.toUpperCase() === 'DESC' ? -1 : 1, _id: 1 })
        .skip((page - 1) * per).limit(per).toArray()
      return rows.map(toRecord)
    },
    readTotal({ search = '' } = {}) { return events.countDocuments(filter(search)) },
    async add(data) {
      const id = data.id ?? crypto.randomUUID()
      if (typeof id !== 'string' || !id.trim()) throw new RangeError('Vigane id.')
      const doc = { ...toDocument(data), _id: id }
      await events.insertOne(doc)
      return toRecord(doc)
    },
    async update(id, change) {
      const values = toDocument(change)
      if (Object.keys(values).length) await events.updateOne({ _id: safeEquals(id) }, { $set: values })
      return findById(id)
    },
    async remove(id) { return (await events.deleteOne({ _id: safeEquals(id) })).deletedCount === 1 }
  }
}

module.exports = {
  mongoBackend, createEventRepo: mongoBackend, INTERFACE, backendFits, PORTABLE, CRITERIA, advise, hybridOk, MIGRATION_STEPS
}

if (require.main === module) {
  const db = makeClient().db('demo_' + crypto.randomUUID())
  const repo = mongoBackend(db)
  async function start() {
    await repo.add({ name: 'C10 proov', price: 12, starts_at: '2027-01-01', seat_count: 12, venue: { name: 'Proovisaal', city: 'Tartu' } })
    require('node:http').createServer(async (req, res) => {
      if (req.method !== 'GET' || req.url !== '/events') return res.writeHead(404).end()
      try {
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(await repo.findAll()))
      } catch {
        res.writeHead(503).end()
      }
    }).listen(31010, '127.0.0.1')
  }
  start()
}
