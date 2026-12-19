const { test } = require('node:test')
const assert = require('node:assert/strict')
const h = require('../security/headers')

test('Kohalikul HTTP-l ei saadeta HSTS-i; HTTPS seadistab kaitsepäised', () => {
  const local = h.securityHeaders({ https: false })
  assert.equal(local['Strict-Transport-Security'], undefined)
  assert.equal(h.gradeHeaders(local).ok, true)
  const secure = h.securityHeaders({ hstsSeconds: 300, csp: "default-src 'self'" })
  assert.equal(secure['Content-Security-Policy'], "default-src 'self'")
  assert.equal(secure['Strict-Transport-Security'], 'max-age=300; includeSubDomains')
  assert.deepEqual(h.gradeHeaders({ ...secure, 'x-powered-by': 'Example' }).tooMuch, ['X-Powered-By'])
})

test('Eraldi sageduspiirangud ja ohutu seadete näidis', () => {
  let time = 0
  const limiter = h.makeRateLimiter({ window: 60000, allowed: 3, now: () => time })
  assert.deepEqual([1, 2, 3].map(() => limiter.check('demo').allowed), [true, true, true])
  assert.deepEqual(limiter.check('demo'), { allowed: false, retryAfter: 60 })
  assert.equal(limiter.check('other').allowed, true)
  time += 60000
  assert.equal(limiter.check('demo').allowed, true)
  assert.deepEqual([4, 5, 7, 50].map(h.lockMs), [0, 60000, 240000, 3600000])
  assert.equal(h.makeExample({ DB_HOST: 'localhost', DB_PASSWORD: 'example', INTERNAL_URL: 'example' }),
    'DB_HOST=localhost\nDB_PASSWORD=\nINTERNAL_URL=')
  assert.deepEqual(h.requireSecrets({ KEY: 'demo' }, ['KEY']), { KEY: 'demo' })
})
