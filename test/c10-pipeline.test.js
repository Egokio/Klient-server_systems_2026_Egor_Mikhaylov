const { test } = require('node:test')
const assert = require('node:assert/strict')
const { MongoClient } = require('mongodb')
const p = require('../nosql/pipeline')

test('Rühmitamine, piletite seos ja kursor', { skip: !process.env.C10_PIPELINE_TEST_URL }, async t => {
  const url = new URL(process.env.C10_PIPELINE_TEST_URL)
  assert.equal(url.hostname, '127.0.0.1')
  const client = await MongoClient.connect(url.toString())
  const db = client.db('piletikassa_pipeline_' + crypto.randomUUID().replaceAll('-', ''))
  t.after(async () => { await db.dropDatabase(); await client.close() })
  const events = db.collection('events')
  await events.insertMany([
    { _id: 1, venue: { city: 'Tartu' }, price: 23.123, seatCount: 12 },
    { _id: 2, venue: { city: 'Tartu' }, price: 30, seatCount: 4 },
    { _id: 3, venue: { city: 'Tallinn' }, price: 20, seatCount: 6 }
  ])
  await db.collection('tickets').insertOne({ _id: 'p1', eventId: 1 })
  assert.deepEqual(await events.aggregate(p.citySummary()).toArray(), [
    { eventCount: 2, city: 'Tartu', avgPrice: 26.56 },
    { eventCount: 1, city: 'Tallinn', avgPrice: 20 }
  ])
  const early = await events.aggregate(p.GOOD_ORDER).toArray()
  const late = await events.aggregate(p.BAD_ORDER).toArray()
  assert.deepEqual(early, late)
  assert.deepEqual(early, [{ _id: 'Tartu', eventCount: 2 }])
  const ticketRows = await events.aggregate(p.orderSummary()).toArray()
  assert.deepEqual(ticketRows[0], { seatCount: 12, sold: 1, free: 11 })
  assert.equal(ticketRows.reduce((total, row) => total + row.sold, 0), 1)
  const ids = []
  assert.equal(await p.aggregateAsStream(db, [{ $sort: { _id: 1 } }], row => ids.push(row._id)), 3)
  assert.deepEqual(ids, [1, 2, 3])
})

test('Varajase filtri kasutus ja koondi valik', () => {
  assert.deepEqual(p.stageNames(p.GOOD_ORDER), ['$match', '$group'])
  assert.equal(p.filterIsFirst(p.GOOD_ORDER).ok, true)
  assert.equal(p.filterIsFirst(p.BAD_ORDER).ok, false)
  assert.match(p.filterIsFirst(p.BAD_ORDER).reason, /2\./)
  assert.equal(p.filterIsFirst([{ $sort: { _id: 1 } }]).ok, true)
  assert.equal(p.adviseSummary({ timesPerDay: 5000, accuracyNeed: 'instant' }), 'counter in document')
  assert.equal(p.adviseSummary({ timesPerDay: 1, accuracyNeed: 'report' }), 'pipeline')
})
