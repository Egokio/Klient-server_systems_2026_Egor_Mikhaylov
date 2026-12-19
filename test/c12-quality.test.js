const test = require('node:test')
const assert = require('node:assert/strict')
const { casesFor, injectAndCheck, isNeeded, expired } = require('../security/quality')

test('C12 Ex6: ordinary comment length and type boundaries', () => {
  const values = casesFor(100)
  assert.deepEqual(values, [1, 100, 101, '100'])
  const validLength = length => Number.isInteger(length) && length > 0 && length <= 100
  assert.deepEqual(values.map(validLength), [true, true, false, false])
  assert.equal(isNeeded({ field: 'name', required: ['name'] }), true)
  assert.equal(isNeeded({ field: 'email', required: ['name'] }), false)
})

test('C12 Ex6: a harmless arithmetic change distinguishes three test outcomes', () => {
  const original = value => value + 1
  const changed = value => value + 2
  const base = { original, changed }
  assert.equal(injectAndCheck({ ...base, check: run => run(3) === 4 }), 'nägi muutust')
  assert.equal(injectAndCheck({ ...base, check: run => run(3) > 0 }), 'ei näinud muutust')
  assert.equal(injectAndCheck({ ...base, check: run => run(3) === 99 }), 'test oli juba katki')
})

test('C12 Ex6: records expire precisely at their retention deadline', () => {
  const start = Date.UTC(2026, 0, 1)
  for (const [kind, deadline] of Object.entries({
    order: Date.UTC(2033, 0, 1), session: Date.UTC(2026, 3, 1),
    web: Date.UTC(2026, 0, 31), incident: Date.UTC(2027, 0, 1)
  })) {
    assert.equal(expired(kind, start, deadline - 1), false)
    assert.equal(expired(kind, start, deadline), true)
  }
})
