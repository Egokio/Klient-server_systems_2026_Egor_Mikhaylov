const { test } = require('node:test')
const assert = require('node:assert/strict')
const d = require('../nosql/document')

test('Sündmuse kaks kuju säilitavad kohad ja kasutavad õiget saalivälja', () => {
  const event = { id: 'a', name: 'Kontsert', venueId: 'v', venueName: 'Saal', venueCity: 'Tartu' }
  const seats = [{ id: 'A01', sold: false }]
  assert.deepEqual(d.normalized(event, seats), {
    events: [{ id: 'a', name: 'Kontsert', venueId: 'v' }],
    seats: [{ id: 'A01', sold: false, eventId: 'a' }]
  })
  assert.deepEqual(d.denormalized(event, seats), {
    events: [{ id: 'a', name: 'Kontsert', venue: { name: 'Saal', city: 'Tartu' }, seats }]
  })
})

test('Andmekuju valik põhineb lugemistel, kirjutustel ja massiivi piiril', () => {
  const hall = d.duplicationCost({ copies: 2000, changesPerDay: 1, readsPerDay: 50000 })
  assert.deepEqual([hall.writes, hall.savedReads, hall.worth], [2000, 50000, true])
  const seats = d.duplicationCost({ copies: 1, changesPerDay: 5000, readsPerDay: 3000 })
  assert.deepEqual([seats.writes, seats.savedReads, seats.worth], [5000, 3000, false])
  assert.deepEqual(Object.keys(d.FAMILIES), ['document', 'key_value', 'column', 'graph'])
  assert.equal(d.pickShape({ readTogether: true, childrenAvg: 12, childrenGrow: false }), 'nested')
  assert.equal(d.pickShape({ readTogether: true, childrenAvg: 12, childrenGrow: true }), 'reference')
  assert.equal(d.pickShape({ readTogether: true, childrenAvg: 500 }), 'reference')
  assert.equal(d.pickShape({ readTogether: true, childrenAvg: 5, childrenQueriedAlone: true }), 'reference')
  assert.equal(d.growingArray({ bounded: false }).advice, 'own collection')
  assert.equal(d.growingArray({ bounded: true }).advice, 'can nest')
  assert.equal(d.checkSize({ text: 'Sündmus' }).fits, true)
  assert.equal(d.checkSize({ text: 'a'.repeat(d.DOC_LIMIT) }).fits, false)
})
