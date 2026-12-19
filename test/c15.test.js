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
  const values = { DB_URL: 'local', SESSION_SECRET: crypto.randomUUID() }
  assert.equal(env.readEnvConfig(values).port, 3000)
  assert.equal(env.readEnvConfig({ ...values, NODE_ENV: 'production' }).cache, 'on')
  assert.throws(() => env.readEnvConfig({ DB_URL: 'local' }), /SESSION_SECRET/)
  assert.equal(env.isAllowedDefault('SESSION_SECRET'), false)
  assert.deepEqual(['paas', 'vps', 'edge'].map(x => env.jobsForYou(x).jobCount), [2, 9, 1])
  const createApp = require('../deploy/app/server')
  for (const mode of ['development', 'production']) {
    const server = createApp(mode, false).listen(0, '127.0.0.1')
    await require('node:events').once(server, 'listening')
    try {
      const base = 'http://127.0.0.1:' + server.address().port
      const response = await fetch(base + '/proov')
      assert.equal(response.status, 500)
      assert.equal(await response.text(), mode === 'development' ? 'Proov ebaõnnestus' : 'Serveri viga')
      assert.deepEqual(await (await fetch(base + '/health')).json(), { ok: true })
    } finally { server.close() }
  }
})

test('Ex2 – ulatus ja takistused', () => {
  const counts = ['big bang', 'blue-green', 'canary'].map(name =>
    strategy.release({ userCount: 10000, strategy: name, detectedAt: 1, totalTime: 10 }).touched)
  assert.deepEqual(counts, [10000, 1000, 500])
  assert.equal(strategy.isDeployable({}).obstacles.length, 4)
  assert.ok(strategy.isDeployable({ committed: true, remoteBranchExists: true, lockFile: true, testsGreen: true }).deployable)
})

test('Ex3 – konteksti ja kihijärjestuse mudel', () => {
  assert.ok(container.layerOrder(container.MULTISTAGE.split('\n')).ok)
  assert.equal(container.layerOrder(container.NAIVE.split('\n')).ok, false)
  assert.equal(container.isRepeatable({ lockFileExists: false, cmd: 'npm ci' }).repeatable, false)
  assert.equal(container.buildTime({ installS: 10, copyS: 2, codeChange: true, orderOk: true }).seconds, 2)
  const files = [{ path: 'server.js', bytes: 50 }, { path: 'server.log', bytes: 50 }]
  assert.deepEqual(container.contextSize(files), { bytes: 50, excluded: 1, savedBytes: 50, fileCount: 1 })
})

test('Ex4 – töövoog ja lipud', () => {
  const all = Object.fromEntries(ci.STEPS.map(step => [step, true]))
  assert.equal(ci.runPipeline(ci.STEPS, all).ran.length, 6)
  const stopped = ci.runPipeline(ci.STEPS, { ...all, 'tests (node --test)': false })
  assert.equal(stopped.ran.length, 3)
  assert.equal(stopped.skipped, 3)
  const state = { branch: 'main', testsGreen: true, approved: true, env: 'production' }
  assert.ok(ci.doesDeploy(state).deploys)
  for (const key of Object.keys(state)) assert.equal(ci.doesDeploy({ ...state, [key]: null }).deploys, false)
  const yaml = "jobs:\n  deploy:\n    needs: build\n    if: github.ref == 'refs/heads/main'\n    environment: production\n    env: { DB_URL: secrets.DB_URL }\n"
  assert.equal(ci.checkWorkflow(yaml).ok, true)
  assert.equal(ci.checkWorkflow('').errors.length, 4)
  assert.deepEqual(ci.secretsInDockerfile(read('app/Dockerfile')), [])
  assert.deepEqual(ci.secretsInDockerfile('ARG SERVICE_TOKEN\nENV PORT=3000'), [{ row: 1 }])
  let count = 0
  for (let id = 1; id <= 1000; id++) {
    const input = { flag: 'new_checkout', userId: id }
    const selected = ci.flagDecision(input)
    assert.equal(selected, ci.flagDecision(input))
    if (selected) count++
  }
  assert.ok(count > 50 && count < 160)
  assert.equal(ci.staleFlags(ci.FLAGS, new Date('2026-10-15')).length, 2)
})

test('Ex5 – skeem ja andmed', async () => {
  const db = new (require('node:sqlite').DatabaseSync)(':memory:')
  const request = async (sql, args = []) => {
    const statement = db.prepare(sql)
    return /^SELECT\b/.test(sql) ? statement.all(...args) : statement.run(...args)
  }
  const runner = migration.makeApplier({ request })
  const first = { number: 1, name: 'ostja tabel', up: ['CREATE TABLE buyer (name TEXT)'] }
  const phone = { number: 2, name: 'telefon', up: ['ALTER TABLE buyer ADD COLUMN phone TEXT NULL'], down: ['ALTER TABLE buyer DROP COLUMN phone'] }
  const old = () => db.prepare('SELECT name FROM buyer').get().name
  const current = () => db.prepare('SELECT phone FROM buyer').get().phone
  try {
    assert.deepEqual((await runner.apply([first])).applied, [1])
    db.prepare('INSERT INTO buyer VALUES (?)').run('Test')
    assert.deepEqual((await runner.apply([phone])).applied, [2])
    assert.equal(old(), 'Test')
    assert.equal(current(), null)
    assert.equal((await runner.apply([first, phone])).skippedOnes, 2)
    db.prepare('UPDATE buyer SET phone=?').run('TEST-01')
    assert.equal(current(), 'TEST-01')
    assert.equal(migration.rollbackKind(phone), 'FULL')
    assert.equal(await runner.rollback(phone), true)
    assert.deepEqual(await runner.done(), [1])
    assert.deepEqual((await runner.apply([phone])).applied, [2])
    assert.equal(current(), null)
    assert.equal(old(), 'Test')
    assert.ok(migration.isSafeDuringDeploy(phone.up[0]).safe)
    assert.equal(migration.isSafeDuringDeploy('ALTER TABLE buyer RENAME COLUMN name TO title').safe, false)
  } finally { db.close() }
})

test('Ex6 – väljalaske kontroll', () => {
  const conf = read('nginx.conf')
  assert.deepEqual(release.auditProxy(conf).missing, [])
  assert.match(conf, /listen 127[.]0[.]0[.]1:18080;/)
  assert.equal(release.auditProxy('').missing.length, 4)
  assert.deepEqual([60, 25, 0].map(days => release.certificateState(days).state), ['ok', 'renew', 'EXPIRED'])
  const state = Object.fromEntries(release.CHECKLIST.map(row => [row.id, true]))
  assert.ok(release.check(state).release)
  state.backup = state.monitoring = false
  assert.deepEqual(release.check(state), { release: false, missing: ['backup', 'monitoring'] })
})
