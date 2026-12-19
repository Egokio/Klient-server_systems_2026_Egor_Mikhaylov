const { test } = require('node:test')
const assert = require('node:assert/strict')
const f = require('../nosql/firestore')

test('Firestore tee ja liitindeks järgivad algmaterjali lepingut', () => {
  assert.equal(f.PATHS.seat('s1', 3, 4), 'events/s1/seats/r3n4')
  assert.deepEqual(f.neededIndex({ collection: 'events', equalities: ['city'], inequalities: ['price'], order: ['city', 'startsAt'] }),
    { collection: 'events', fields: ['city', 'price', 'startsAt'], composite: true })
  assert.equal(f.neededIndex({ collection: 'events', order: ['startsAt'] }).composite, false)
})

test('Firestore emulaatoris eraldi sündmus, kohad ja kuulaja', { skip: !process.env.C10_FS_REVIEW_PORT }, async t => {
  const store = f.localStore({ host: '127.0.0.1:' + process.env.C10_FS_REVIEW_PORT })
  t.after(store.close)
  const { db } = store
  const id = 'review-' + crypto.randomUUID()
  assert.equal(await f.readEvent(db, id), null)
  await f.makeEvent(db, id, { name: 'Kontsert', price: 24 })
  assert.deepEqual(await f.readEvent(db, id), { name: 'Kontsert', price: 24 })
  assert.equal((await f.makeSeats(db, id, 3, 4)).length, 12)
  await assert.rejects(f.markSold(db, id, 8, 8, 'buyer'), { code: 5 })
  let stop
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Kuulaja ei vastanud')), 10000)
      timer.unref()
      stop = f.watchFreeSeats(db, id, {
        onChange(snapshot) {
          if (snapshot.free === 12 && snapshot.changes.every(c => c.kind === 'added')) {
            f.markSold(db, id, 1, 1, 'buyer').catch(reject)
          } else if (snapshot.free === 11 && snapshot.changes.some(c => c.kind === 'removed' && c.id === 'r1n1')) {
            clearTimeout(timer)
            resolve()
          } else {
            reject(Error('Vale kuulaja vastus'))
          }
        },
        err: reject
      })
    })
  } finally { stop?.() }
  assert.equal((await f.readAll(f.allFreeSeats(db, { per: 50 }))).length, 11)
})
