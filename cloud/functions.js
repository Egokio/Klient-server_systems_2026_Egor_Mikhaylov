const { FieldValue } = require('firebase-admin/firestore')
exports.TRIGGERS = ['HTTP', 'Firestore', 'Storage', 'ajakava']
exports.TRIGGER_LIMIT = 'Sündmus võib korduda ja järjekord pole kindel.'
exports.MARKERS = 'Üks dokument sündmuse kohta samas tehingus loenduriga.'
exports.COUNTER = 'Eraldi loendur võib suure koormuse korral vajada jagamist.'
exports.CONNECTION_PLACE = 'Üks ühendus funktsiooni eksemplari kohta'
exports.EMULATORS = ['auth', 'firestore', 'storage', 'hosting']
exports.EMULATOR_DIFFERS = ['indeksid', 'kvoodid', 'allkirjad']
exports.BLAZE = 'Pilvefunktsioonide avaldamine vajab arveldust.'
exports.COLD_START = 'Uus eksemplar peab esmalt laadima koodi ja looma ühenduse.'
exports.DATA = 'Hoia funktsioon andmete lähedal ning kasuta ainult vajalikke välju.'
exports.isCycle = (source, target) => source === target
exports.makeFirebaseJson = () => require('../firebase.json')
exports.applyOnce = (db, event) => {
  const marker = db.collection('markers').doc(event.id)
  const counter = db.collection('counters').doc(event.eventId)
  return db.runTransaction(async tx => {
    if ((await tx.get(marker)).exists) return false
    tx.create(marker, { eventId: event.eventId })
    tx.set(counter, { sold: FieldValue.increment(event.count) }, { merge: true })
    return true
  })
}
exports.makeTrigger = ({ connect, source = 'orders', target = 'counters' }) => {
  if (exports.isCycle(source, target)) throw Error('Päästik ei tohi kirjutada samasse kogusse')
  let db
  return event => {
    if (!db) db = connect()
    return exports.applyOnce(db, event)
  }
}
