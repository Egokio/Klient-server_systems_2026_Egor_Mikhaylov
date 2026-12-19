const test = require('node:test')
const assert = require('node:assert/strict')
const functions = require('../cloud/functions')

test('C13: destination path and emitted Firebase configuration', () => {
  const cases = [
    ['events/{id}', 'events/first', true],
    ['orders/{id}', 'events/first', false],
    ['events/{id}/seats/{id}', 'events/first', false],
    ['events/{id}/seats/{id}', 'events/first/seats/1', true]
  ]
  for (const [triggerPath, writePath, cycle] of cases) {
    const answer = functions.isCycle({ triggerPath, writePath })
    assert.equal(answer.cycle, cycle)
    assert.equal(answer.reason === null, !cycle)
  }
  assert.deepEqual(functions.makeFirebaseJson(), require('../firebase.json'))
})

test('C13: repeated delivery, transaction rollback and real Firebase trigger', {
  skip: process.env.C13_TEST !== 'yes',
  timeout: 60000
}, async () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST ?? '127.0.0.1:' + functions.EMULATORS.firestore
  assert.match(host, /^127\.0\.0\.1:[0-9]+$/)
  process.env.FIRESTORE_EMULATOR_HOST = host
  const { initializeApp, deleteApp } = require('firebase-admin/app')
  const { getFirestore } = require('firebase-admin/firestore')
  const app = initializeApp({ projectId: 'demo-piletikassa' })
  const db = getFirestore(app)
  const id = 'c13-test-' + crypto.randomUUID()
  try {
    let calls = 0
    const connect = () => { calls++; return db }
    assert.throws(() => functions.makeTrigger({ connect, listens: 'events', writes: 'events' }))
    const first = functions.makeTrigger({ connect })
    const second = functions.makeTrigger({ connect })
    assert.equal(calls, 0)
    const a = { eventId: id + '-a', data: { eventId: id, seats: 2 } }
    const b = { eventId: id + '-b', data: { eventId: id, seats: 3 } }
    assert.equal((await first(a)).done, true)
    assert.deepEqual(await second(a), { done: false, reason: 'juba nähtud' })
    assert.equal((await Promise.all([first(b), second(b)])).filter(x => x.done).length, 1)
    assert.equal(calls, 2)
    assert.equal((await db.collection('events').doc(id).get()).get('changedSeats'), 5)
    for (const key of [a.eventId, b.eventId]) {
      assert.equal((await db.collection(functions.MARKERS).doc(key).get()).exists, true)
    }
    const retry = id + '-retry'
    await assert.rejects(functions.applyOnce(db, retry, async () => {
      await Promise.resolve()
      throw new Error('proov')
    }), /proov/)
    assert.equal((await db.collection(functions.MARKERS).doc(retry).get()).exists, false)
    assert.equal(await functions.applyOnce(db, retry, () => {}), true)

    const localEvent = db.collection('events').doc(id + '-live')
    await db.collection('orders').doc(id).set({ eventId: localEvent.id, seats: 4 })
    let count
    for (let attempt = 0; attempt < 80; attempt++) {
      count = (await localEvent.get()).get('changedSeats')
      if (count === 4) break
      await new Promise(resolve => setTimeout(resolve, 250))
    }
    assert.equal(count, 4)
  } finally {
    await db.terminate()
    await deleteApp(app)
  }
})
