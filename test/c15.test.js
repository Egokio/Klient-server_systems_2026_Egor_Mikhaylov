const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname, '../deploy', file), 'utf8')
const env = require('../deploy/environments')
const strategy = require('../deploy/strategy')
const container = require('../deploy/container')
const ci = require('../deploy/ci')
const migration = require('../deploy/migration')
const release = require('../deploy/release')

test('Ex1 – seadistus ja vastused', async () => {
  const config = { DB_URL: 'local', SESSION_SECRET: crypto.randomUUID() }
  assert.equal(env.readEnvConfig(config).port, 3000)
  assert.throws(() => env.readEnvConfig({ DB_URL: 'local' }), /SESSION_SECRET/)
  assert.equal(env.isAllowedDefault('SESSION_SECRET'), false)
  assert.deepEqual(['PaaS', 'VPS', 'edge'].map(x => env.jobsForYou(x).length), [2, 9, 1])
  const createApp = require('../deploy/app/server')
  const old = process.env.NODE_ENV
  try {
    for (const mode of ['development', 'production']) {
      process.env.NODE_ENV = mode
      const app = createApp(mode, false)
      assert.equal(app.get('env'), mode)
      const server = app.listen(0, '127.0.0.1')
      await require('node:events').once(server, 'listening')
      try {
        const base = 'http://127.0.0.1:' + server.address().port
        const response = await fetch(base + '/proov')
        const body = await response.text()
        assert.equal(response.status, 500)
        assert.equal(body, mode === 'development' ? 'Proov ebaõnnestus' : 'Serveri viga')
        console.log(mode, Buffer.byteLength(body), 'baiti')
        assert.deepEqual(await (await fetch(base + '/health')).json(), { ok: true })
      } finally { server.close() }
    }
  } finally {
    if (old === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = old
  }
})

test('Ex2 – ulatus ja takistused', () => {
  const counts = ['all', 'blueGreen', 'canary'].map(name => strategy.release({ users: 10000, strategy: name }))
  assert.deepEqual(counts, [10000, 1000, 500])
  assert.equal(strategy.isDeployable({}).length, 4)
  assert.deepEqual(strategy.isDeployable({ build: true, config: true, backup: true, tests: true }), [])
})

test('Ex3 – ehitus', () => {
  const lines = read('app/Dockerfile').split(/\r?\n/)
  assert.ok(container.layerOrder(lines))
  assert.equal(container.layerOrder(['COPY . .', 'COPY package.json ./', 'RUN npm ci']), false)
  assert.equal(container.isRepeatable({ lock: false, ci: true, pinned: true }), false)
  assert.equal(container.buildTime({ install: 10, build: 2, cached: true }), 2)
  const files = [{ name: 'server.js', size: 50 }, { name: 'main.cjs', size: 50 }]
  assert.deepEqual(container.contextSize(files), { all: 100, kept: 50, excluded: 50 })
  assert.ok(read('app/.dockerignore').startsWith('**'))
})

test('Ex4 – töövoog ja lipud', () => {
  assert.equal(ci.runPipeline(() => true).ran.length, 6)
  const stopped = ci.runPipeline(step => step !== 'testid')
  assert.equal(stopped.ran.length, 3)
  assert.equal(stopped.skipped.length, 3)
  const state = { branch: 'main', tests: true, approved: true, environment: 'production' }
  assert.ok(ci.doesDeploy(state))
  for (const key of Object.keys(state)) assert.equal(ci.doesDeploy({ ...state, [key]: null }), false)
  assert.deepEqual(ci.checkWorkflow(read('ci.yml.example')), [])
  assert.equal(ci.checkWorkflow('').length, 4)
  assert.deepEqual(ci.secretsInDockerfile(read('app/Dockerfile')), [])
  let count = 0
  for (let id = 1; id <= 1000; id++) {
    const selected = ci.flagDecision(ci.FLAGS[0], id)
    assert.equal(selected, ci.flagDecision(ci.FLAGS[0], id))
    if (selected) count++
  }
  console.log('Valitud', count)
  assert.ok(count > 0 && count < 1000)
  assert.equal(ci.staleFlags('2026-05-01').filter(flag => flag.owner).length, 2)
})

test('Ex5 – skeem ja andmed', () => {
  const db = new (require('node:sqlite').DatabaseSync)(':memory:')
  const runner = migration.makeApplier(db)
  const first = { id: 1, up: 'CREATE TABLE buyer (name TEXT)' }
  const phone = { id: 2, up: 'ALTER TABLE buyer ADD COLUMN phone TEXT NULL', down: 'ALTER TABLE buyer DROP COLUMN phone', losesData: true }
  const old = () => db.prepare('SELECT name FROM buyer').get().name
  const current = () => db.prepare('SELECT phone FROM buyer').get().phone
  try {
    assert.ok(runner.apply(first))
    db.prepare('INSERT INTO buyer VALUES (?)').run('Test')
    assert.ok(runner.apply(phone))
    assert.equal(old(), 'Test')
    assert.equal(current(), null)
    assert.equal([first, phone].filter(runner.apply).length, 0)
    db.prepare('UPDATE buyer SET phone=?').run('TEST-01')
    assert.equal(current(), 'TEST-01')
    assert.equal(migration.rollbackKind(phone), 'PARTIAL')
    assert.ok(runner.rollback(phone))
    assert.ok(runner.apply(phone))
    assert.equal(current(), null)
    assert.equal(old(), 'Test')
    assert.ok(migration.isSafeDuringDeploy(phone.up))
    const rename = 'ALTER TABLE buyer RENAME COLUMN name TO title'
    assert.equal(migration.isSafeDuringDeploy(rename), false)
    db.exec(rename)
    assert.throws(old, /no such column: name/)
    assert.equal(db.prepare('SELECT title FROM buyer').get().title, 'Test')
  } finally { db.close() }
})

test('Ex6 – väljalaske kontroll', () => {
  const conf = read('nginx.conf')
  assert.deepEqual(release.auditProxy(conf), [])
  assert.match(conf, /listen 127[.]0[.]0[.]1:18080;/)
  assert.equal(release.auditProxy('').length, 4)
  assert.deepEqual([60, 25, 0].map(release.certificateState), ['ok', 'renew', 'EXPIRED'])
  const state = Object.fromEntries(Object.keys(release.CHECKLIST).map(key => [key, true]))
  assert.ok(release.check(state).allowed)
  state.backup = state.monitoring = false
  assert.deepEqual(release.check(state), { allowed: false, missing: ['backup', 'monitoring'] })
})
