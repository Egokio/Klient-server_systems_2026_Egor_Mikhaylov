const test = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { setTimeout: pause } = require('node:timers/promises')
const { DatabaseSync } = require('node:sqlite')
const { createApp } = require('../runtime/app')
const log = require('../runtime/log')
const metrics = require('../runtime/metrics')
const resilience = require('../runtime/resilience')
const cache = require('../runtime/performance')
const load = require('../runtime/load')
const summary = require('../runtime/summary')
const host = '127.0.0.1'
const round = ms => Number(ms.toFixed(3))

async function local(t, options) {
  const { server, shutdown } = createApp({ write: () => {}, ...options })
  server.listen(0, host)
  await once(server, 'listening')
  t.after(() => { server.close(); server.closeAllConnections() })
  const port = server.address().port
  async function get(path) {
    const start = performance.now()
    const res = await fetch('http://' + host + ':' + port + path, { signal: AbortSignal.timeout(1500) })
    const body = await res.json()
    return { status: res.status, body, ms: performance.now() - start }
  }
  return { get, port, shutdown }
}

test('Ex1 – elusolek ja valmisolek', async t => {
  for (const limit of [null, 400]) {
    let mode = 'terve'
    const { get } = await local(t, { limit, check: async () => {
      if (mode === 'keeldub') throw Error('katse')
      if (mode === 'vaikib') await pause(1650)
      return true
    } })
    for (mode of ['terve', 'keeldub', 'vaikib']) {
      const alive = await get('/health/alive')
      assert.equal(alive.status, 200)
      if (limit === null && mode === 'vaikib') {
        await assert.rejects(get('/health/ready'), { name: 'TimeoutError' })
        console.log(mode, limit, round(alive.ms), 'ajalõpp')
        continue
      }
      const ready = await get('/health/ready')
      assert.equal(ready.status, mode === 'terve' ? 200 : 503)
      assert.equal(ready.body.db, mode === 'terve' ? 'ok' : 'broken')
      console.log(mode, limit, round(alive.ms), ready.status, round(ready.ms))
    }
    mode = 'terve'
    assert.equal((await get('/health/ready')).status, 200)
  }
  const lines = []
  const record = log.makeLogger({ out: line => lines.push(JSON.parse(line)) })
  const sample = { requestId: crypto.randomUUID(), status: 200, ms: 2, nested: { email: 'näide', card: 'näide' }, password: 'näide', authorization: 'näide' }
  record('debug', 'katse', sample)
  record('info', 'katse', sample)
  assert.equal(lines.length, 1)
  assert.ok(log.REQUIRED_FIELDS.every(key => key in lines[0]))
  assert.equal(lines[0].nested.email, '[eemaldatud]')
  assert.throws(() => record('info', 'katse'))
})

test('Ex2 – 100 järjestikust kohalikku päringut', async t => {
  let id = 0
  const { get } = await local(t, { events: async () => {
    id++
    if (id % 25 === 0) await pause(120)
    return [{ id }]
  } })
  const values = metrics.makeMetrics()
  for (let i = 1; i <= 100; i++) {
    const res = await get('/events')
    assert.equal(res.body[0].id, i)
    values.add({ durationMs: res.ms, err: res.status >= 500 })
  }
  const result = values.summary()
  console.log('Keskmine, p50, p95, p99', [result.average, result.p50, result.p95, result.p99].map(round))
  assert.equal((await get('/metrics')).body.requests, 100)
  const small = metrics.makeMetrics()
  for (let i = 1; i <= 10; i++) small.add({ durationMs: i === 10 ? 121 : 1 })
  const s = small.summary()
  assert.deepEqual([s.average, s.p50, s.p95, s.p99], [13, 1, 121, 121])
  assert.ok(metrics.shouldAlert({ requests: 100, errorRatePercent: 12 }).warnOn)
  assert.equal(metrics.shouldAlert({ requests: 3, errorRatePercent: 100 }).warnOn, false)
  const sent = []
  const reporter = metrics.makeErrorReporter({ send: item => sent.push(item) })
  for (let i = 1; i <= 100; i++) reporter.report(Error('Üritus ' + i + ' ' + crypto.randomUUID()), { status: 500, email: 'näide' })
  reporter.report(Error('Andmebaas'))
  assert.equal(reporter.groupCount(), 2)
  assert.equal(sent.length, 4)
  assert.ok(sent.every(item => !item.email))
})

test('Ex3 – pooleliolev töö ja kaitselüliti', async t => {
  const net = require('node:net')
  let started, finish
  const active = new Promise(resolve => { started = resolve })
  const work = new Promise(resolve => { finish = resolve })
  const { port, shutdown } = await local(t, { events: () => { started(); return work } })
  const socket = net.connect(port, host)
  t.after(() => socket.destroy())
  socket.setTimeout(3000, () => socket.destroy())
  const closed = once(socket, 'close')
  let answer = ''
  socket.on('data', chunk => { answer += chunk })
  await once(socket, 'connect')
  socket.write('GET /events HTTP/1.1\r\nHost: localhost\r\n\r\n')
  await active
  const stopped = shutdown.close()
  socket.write('GET /health/alive HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n')
  const next = net.connect(port, host)
  const [error] = await once(next, 'error')
  assert.equal(error.code, 'ECONNREFUSED')
  finish([{ id: 1 }])
  await closed
  await stopped
  assert.deepEqual(answer.match(/HTTP\/1.1 \d+/g), ['HTTP/1.1 200', 'HTTP/1.1 503'])
  let attempts = 0
  const breaker = resilience.makeCircuitBreaker()
  const operation = async () => {
    attempts++
    await pause(120)
    throw Error('Katse')
  }
  const times = []
  for (let i = 0; i < 4; i++) {
    const start = performance.now()
    await breaker.call(operation).catch(() => {})
    times.push(round(performance.now() - start))
  }
  assert.equal(attempts, 3)
  console.log('Lüliti ms', times)
  assert.deepEqual(resilience.partiallyWorking({ events: true, recommendations: false }), { shown: true, missing: ['recommendations'] })
})

test('Ex4 – vastuse pakkimine', async t => {
  const z = require('node:zlib')
  const events = Array.from({ length: 500 }, (_, id) => ({ id, name: 'Kontsert', venue: 'Tartu', seats: 24 }))
  const { get } = await local(t, { events: () => events })
  const json = Buffer.from(JSON.stringify((await get('/events')).body))
  const gzip = z.gzipSync(json), br = z.brotliCompressSync(json)
  assert.deepEqual(z.gunzipSync(gzip), json)
  assert.deepEqual(z.brotliDecompressSync(br), json)
  const random = require('node:crypto').randomBytes(50000)
  console.log('JSON, gzip, br, juhuslik gzip', json.length, gzip.length, br.length, z.gzipSync(random).length)
  assert.ok(cache.shouldCompress('application/json', json.length).compress)
  assert.equal(cache.shouldCompress('image/jpeg', 50000).compress, false)
  assert.equal(cache.pickStrategy({ assetKind: 'html' }), 'short lifetime + validation')
  assert.equal(cache.requestsToServer({ requests: 100000, hitRate: 0.92 }).toServer, 8000)
})

test('Ex5 – 50 000 näidisrida', async t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec('CREATE TABLE ticket (code INTEGER, price INTEGER)')
  db.exec('WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<50000) INSERT INTO ticket SELECT i, 12 FROM n')
  const sql = 'SELECT price FROM ticket WHERE code=?'
  function measure() {
    const plan = db.prepare('EXPLAIN QUERY PLAN ' + sql).get(25000).detail
    const query = db.prepare(sql)
    const start = performance.now()
    for (let i = 1; i <= 20; i++) assert.equal(query.get(i * 2345).price, 12)
    console.log(plan, 'keskmine ms', round((performance.now() - start) / 20))
    return plan
  }
  assert.match(measure(), /SCAN/)
  db.exec('CREATE INDEX ticket_code ON ticket(code)')
  assert.match(measure(), /SEARCH/)
  for (const size of [2, 6]) {
    const start = performance.now()
    for (let i = 0; i < 6; i += size) {
      await Promise.all(Array.from({ length: size }, async (_, j) => {
        await pause(200)
        return db.prepare(sql).get(i + j + 1)
      }))
    }
    console.log('Kogumi mudel', size, round(performance.now() - start))
  }
  assert.equal(load.poolWaitMs({ requests: 6, poolSize: 2, requestMs: 200 }).lastWaitMs, 400)
  assert.equal(load.requestsTotal({ rowCount: 10, inLoop: true }), 11)
  assert.equal(load.requestsTotal({ rowCount: 10, inLoop: false }), 1)
  const curve = [{ load: 50, p95: 61 }, { load: 100, p95: 190 }, { load: 200, p95: 940 }]
  assert.equal(load.findBreakingPoint(curve).breakingPoint, 100)
  assert.equal(load.diagnosis({ poolWait: 200, dbTimeMs: 5, cpu: 1 }).bottleneck, 'connection pool')
})

test('Ex6 – üks päring ja ajakulu', async t => {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec('CREATE TABLE event(id INTEGER PRIMARY KEY, seats INTEGER)')
  db.exec('INSERT INTO event VALUES(1, 24)')
  let dbMs
  const { get } = await local(t, { events: () => {
    const start = performance.now()
    const rows = db.prepare('SELECT seats FROM event WHERE id=?').all(1)
    dbMs = performance.now() - start
    return rows
  } })
  const result = await get('/events')
  assert.equal(result.body[0].seats, 24)
  console.log('Kokku ms, db ms, db %', round(result.ms), round(dbMs), round(100 * dbMs / result.ms))
  assert.equal(summary.budget().total, 200)
  assert.deepEqual(summary.fitsBudget({ db: 420, code: 4 }), { total: 424, fits: false, placeToFix: 'db', placeMs: 420 })
  assert.equal(summary.recoveryDrill({ daysSinceLastDrill: 91, measuredRtoMin: 180, allowedRtoMin: 60, backupAgeHours: 72 }).findings.length, 3)
  assert.equal(summary.recoveryDrill({ daysSinceLastDrill: 2, measuredRtoMin: 20, allowedRtoMin: 60, backupAgeHours: 6 }).ok, true)
  assert.equal(summary.needsTool({ tool: 'iac', problem: 'korratav' }).advice, 'consider')
  const fs = require('node:fs')
  const path = require('node:path')
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'c16-test-'))
  const file = path.join(dir, 'backup.db')
  try {
    await require('node:sqlite').backup(db, file)
    const start = performance.now()
    const restored = new DatabaseSync(file, { readOnly: true })
    try {
      assert.equal(restored.prepare('SELECT seats FROM event WHERE id=?').get(1).seats, 24)
      assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check, 'ok')
      console.log('Taastefaili avamine ja kontroll ms', round(performance.now() - start))
    } finally { restored.close() }
  } finally {
    if (fs.existsSync(file)) fs.unlinkSync(file)
    fs.rmdirSync(dir)
  }
})
