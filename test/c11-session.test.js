const { test } = require('node:test')
const assert = require('node:assert/strict')
const s = require('../security/session')

test('Kohandatud kestus, tegevusetus ja koristamine', () => {
  let now = 1000
  const store = s.makeMemoryStore({ now: () => now })
  const id = store.make('buyer', { lifetimeMs: 60000 })
  assert.equal(store.read(id).userId, 'buyer')
  now += 60000
  assert.equal(store.read(id), null)
  assert.equal(store.size(), 0)
  assert.deepEqual(s.isValid({ expires: now + 3600000 }, { now, lastSeen: now - 31 * 60000 }), {
    valid: false, reason: 'idle'
  })
  assert.deepEqual(s.isValid({ expires: now }, { now, lastSeen: now }), {
    valid: false, reason: 'absolute'
  })
})

test('Sisselogimine loob uue sessiooni ja küpsise ulatus ei muutu', () => {
  const store = s.makeMemoryStore()
  const before = store.make('visitor')
  const after = s.bindSignIn(store, before, 'buyer', { lifetimeMs: 60000 })
  assert.notEqual(after, before)
  assert.equal(store.read(before), null)
  assert.equal(store.read(after).userId, 'buyer')
  const line = s.cookieLine(after, s.cookieOptions({ lifetimeMs: 3600000 }))
  assert.match(line, /^__Host-session=/)
  assert.match(line, /Max-Age=3600/)
  for (const attribute of ['Path=/', 'SameSite=Lax', 'HttpOnly', 'Secure']) {
    assert.ok(line.includes(attribute) && s.clearLine().includes(attribute))
  }
  assert.match(s.clearLine(), /Max-Age=0/)
  assert.doesNotMatch(line, /Domain=/i)
})
