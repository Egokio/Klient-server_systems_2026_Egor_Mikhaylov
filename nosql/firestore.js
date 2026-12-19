const { initializeApp, deleteApp } = require('firebase-admin/app')
const { getFirestore } = require('firebase-admin/firestore')

function localStore({ host = '127.0.0.1:18081' } = {}) {
  if (!/^127\.0\.0\.1:[1-9]\d{0,4}$/.test(host)) throw new RangeError('Kasuta kohalikku emulaatorit')
  process.env.FIRESTORE_EMULATOR_HOST = host
  const app = initializeApp({ projectId: 'demo-piletikassa-c10' }, crypto.randomUUID())
  const db = getFirestore(app)
  return { db, close: async () => { await db.terminate(); await deleteApp(app) } }
}

const DOC_LIMIT = 1024 * 1024
const seatId = (row, number) => 'r' + row + 'n' + number
const PATHS = {
  events: 'events',
  event: id => 'events/' + id,
  seats: id => 'events/' + id + '/seats',
  seat: (id, row, number) => 'events/' + id + '/seats/' + seatId(row, number)
}

const INDEXES = [
  { collection: 'events', fields: ['venue.city', 'startsAt'] },
  { collection: 'events', fields: ['price', 'startsAt'] }
]
const CANNOT_DO = [
  'JOIN eri kollektsioonide vahel',
  'Suvaline GROUP BY',
  'Täistekstiotsing ilma eraldi teenuseta',
  'Indeksita väljadega päring',
  'Suvalise alamstringi otsing'
]

function neededIndex({ collection, equalities = [], inequalities = [], order = [] }) {
  const fields = [...new Set([...equalities, ...inequalities, ...order])]
  return { collection, fields, composite: fields.length > 1 }
}

function makeEvent(db, id, fields) {
  return db.doc(PATHS.event(id)).set(fields)
}

async function readEvent(db, id) {
  const snapshot = await db.doc(PATHS.event(id)).get()
  return snapshot.exists ? snapshot.data() : null
}

async function readAll(query) {
  return (await query.get()).docs.map(doc => doc.data())
}

async function makeSeats(db, id, rows, columns) {
  const batch = db.batch()
  const paths = []
  for (let row = 1; row <= rows; row++) {
    for (let number = 1; number <= columns; number++) {
      const path = PATHS.seat(id, row, number)
      batch.set(db.doc(path), { free: true, row, number })
      paths.push(path)
    }
  }
  await batch.commit()
  return paths
}

function markSold(db, id, row, number, buyerId) {
  return db.doc(PATHS.seat(id, row, number)).update({ free: false, buyerId })
}

function allFreeSeats(db, { per = 100 } = {}) {
  return db.collectionGroup('seats').where('free', '==', true).limit(per)
}

function watchFreeSeats(db, id, { onChange, err }) {
  return db.collection(PATHS.seats(id)).where('free', '==', true).onSnapshot(snapshot => {
    onChange({
      free: snapshot.size,
      changes: snapshot.docChanges().map(change => ({ kind: change.type, id: change.doc.id }))
    })
  }, err)
}

module.exports = {
  localStore, DOC_LIMIT, PATHS, INDEXES, CANNOT_DO, neededIndex, seatId,
  makeEvent, readEvent, readAll, makeSeats, markSold, allFreeSeats, watchFreeSeats
}
