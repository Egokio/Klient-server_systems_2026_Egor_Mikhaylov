const test = require('node:test')
const assert = require('node:assert/strict')
const m = require('../cloud/models')
const r = require('../cloud/resources')
const h = require('../cloud/hosting')
const b = require('../cloud/blob')
const f = require('../cloud/serverless')
const monitor = require('../cloud/monitoring')

test('Ex1 – kihid ja kohalik HTTP', async () => {
  for (const [model, n] of Object.entries({ IaaS: 5, PaaS: 3, FaaS: 3, SaaS: 2 })) {
    const own = m.LAYERS.filter(layer => m.whoManages(model, layer) === 'you')
    assert.equal(own.length, n)
    assert.deepEqual(own.slice(-2), ['data', 'access'])
  }
  assert.equal(m.suitableModel({ persistentConnection: true, rareUse: true }), 'paas')
  assert.equal(m.pickRegion({ personalData: true }).inChoice, 3)
  assert.deepEqual(m.regionRtt().map(row => row.rttMs), [4.4, 14.6, 20, 72.4, 92.7])
  const server = require('node:http').createServer((req, res) => res.end('OK'))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const url = 'http://127.0.0.1:' + server.address().port
    await (await fetch(url)).text()
    const start = performance.now()
    assert.equal(await (await fetch(url)).text(), 'OK')
    console.log('HTTP ms', (performance.now() - start).toFixed(2))
  } finally { server.close() }
})

test('Ex2 – ressursid', () => {
  const group = r.makeGroup(['app', 'plan', 'db', 'storage', 'appi'].map(name => ({ name })))
  assert.deepEqual(group.deleteOneByOne(['app', 'plan', 'db', 'storage']), ['appi'])
  group.deleteGroup()
  assert.equal(group.aliveCount(), 0)
  for (const type of ['resourceGroup', 'webApp', 'keyVault', 'storageAccount']) {
    assert.ok(r.makeName({ type, project: 'pilet', env: 'dev', region: 'north-europe' }).ok)
  }
  for (const [type, name] of [['webApp', '-app'], ['storageAccount', 'St'], ['storageAccount', 'st-a'],
    ['keyVault', 'a--b'], ['resourceGroup', 'rg.']]) {
    assert.equal(r.checkName(type, name).ok, false)
  }
  const registry = r.makeRegistry(['vana'])
  assert.equal(registry.attempt('vana').free, false)
  assert.ok(registry.attempt('uus').free)
  assert.equal(registry.attempt('UUS').free, false)
  assert.ok(r.azCmd('group', { group: 'rg-pilet-dev', region: 'northeurope' }).startsWith('az '))
})

test('Ex3 – pesad, võrk ja varukoopia', async () => {
  const site = require('../cloud/appservice.json').resources[0]
  assert.equal(site.properties.httpsOnly, true)
  assert.equal(site.properties.publicNetworkAccess, 'Disabled')
  assert.equal(site.properties.siteConfig.healthCheckPath, '/api/health')
  const slots = {
    production: { VERSION: 'v1', DB_HOST: 'prod.mysql', DB_NAME: 'pilet', MODE: 'prod' },
    staging: { VERSION: 'v2', DB_HOST: 'test.mysql', DB_NAME: 'test', MODE: 'dev' }
  }
  const sticky = ['DB_HOST', 'DB_NAME', 'MODE']
  assert.throws(() => h.readSettings({}, sticky))
  const preview = h.swapPreview(slots, [])
  assert.equal(preview.length, 4)
  assert.deepEqual(h.swapPreview(slots, sticky), [{ setting: 'VERSION', from: 'v1', to: 'v2' }])
  const ranges = [{ name: 'test', from: '192.0.2.1', end: '192.0.2.2' }]
  assert.equal(h.ipAllowed('192.0.2.3', ranges).allowed, false)
  assert.equal(h.ipAllowed('192.0.2.2', ranges).rule, 'test')
  const { DatabaseSync, backup } = require('node:sqlite')
  const fs = require('node:fs')
  const path = require('node:path')
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'pilet-c14-'))
  const file = path.join(dir, 'copy.db')
  const original = new DatabaseSync(':memory:')
  original.exec('CREATE TABLE seat(id INTEGER PRIMARY KEY, event_id INTEGER, row_no INTEGER, place INTEGER)')
  const insert = original.prepare('INSERT INTO seat(event_id,row_no,place) VALUES(1,?,?)')
  for (let row = 1; row <= 3; row++) for (let place = 1; place <= 4; place++) insert.run(row, place)
  const count = db => db.prepare('SELECT COUNT(*) AS n FROM seat').get().n
  const start = performance.now()
  await backup(original, file)
  const middle = performance.now()
  const restored = new DatabaseSync(file)
  assert.equal(count(restored), 12)
  console.log('Baiti, koopia ms, avamine ja kontroll ms', fs.statSync(file).size, (middle-start).toFixed(2), (performance.now()-middle).toFixed(2))
  restored.exec('INSERT INTO seat(event_id,row_no,place) VALUES(1,4,1)')
  assert.equal(count(restored), 13)
  assert.equal(count(original), 12)
  restored.close()
  original.close()
  fs.unlinkSync(file)
  fs.rmdirSync(dir)
})

test('Ex4 – säilitus ja õigused', () => {
  assert.deepEqual(Object.keys(b.STORAGE_TIERS).map(tier => b.actualRetention(tier, 2).billed), [2, 30, 90, 180])
  assert.equal(b.storageCost(1, 2, 0.0179).toFixed(6), '0.001193')
  assert.equal(b.pickTier({}), 'privateBox')
  assert.equal(b.bestConnection({ azureInside: true }).how, 'hallatud identiteet')
  assert.equal(b.maskSecret('AccountName=example;AccountKey=demo'), 'AccountName=example;AccountKey=***')
})

test('Ex4 – Azurite', { skip: process.env.C14_BLOB !== 'yes' }, async () => {
  const { BlobServiceClient, BlobSASPermissions } = require('@azure/storage-blob')
  const service = BlobServiceClient.fromConnectionString('UseDevelopmentStorage=true')
  assert.equal(new URL(service.url).hostname, '127.0.0.1')
  const data = Buffer.from('Piletikassa')
  for (const level of ['private', 'blob', 'container']) {
    const container = service.getContainerClient('pilet-' + crypto.randomUUID())
    await container.create(level === 'private' ? {} : { access: level })
    try {
      const file = container.getBlockBlobClient('pilet.txt')
      await file.uploadData(data)
      const get = await fetch(file.url)
      const list = await fetch(container.url + '?restype=container&comp=list')
      console.log(level, get.status, list.status)
      assert.equal(get.ok, level !== 'private')
      assert.equal(list.ok, level === 'container')
      if (level !== 'private') continue
      async function request(permission, method, time) {
        const policy = b.makeSasPolicy({ activity: permission === 'r' ? 'download' : 'upload' })
        const url = await file.generateSasUrl({ expiresOn: new Date(time + policy.lengthMin * 60_000), permissions: BlobSASPermissions.parse(policy.permissions) })
        const options = method === 'PUT' ? { method, headers: { 'x-ms-blob-type': 'BlockBlob' }, body: data } : {}
        return (await fetch(url, options)).status
      }
      const codes = [await request('r', 'GET'), await request('r', 'GET', Date.now()-3600000),
        await request('r', 'PUT'), await request('w', 'PUT')]
      console.log('SAS', codes)
      assert.deepEqual(codes, [200, 403, 403, 201])
    } finally { await container.delete() }
  }
})

test('Ex5 – kaks väljundit ja arvutus', async () => {
  const jobWithBindings = f.makeFunction({ trigger: 'http', outputs: ['ticket', 'message'] })
  const result = await jobWithBindings.start({ id: 1 }, ({ id }) => ({ ticket: { id }, message: { orderId: id } }))
  assert.deepEqual(result, { ticket: { id: 1 }, message: { orderId: 1 } })
  const job = { lengthMs: 200, calls: 1000000 }
  assert.equal(f.gbSeconds({ ...job, memMb: 128 }), 25000)
  assert.equal(f.gbSeconds({ ...job, memMb: 512 }), 100000)
  assert.match(f.suitableRuntime({ needsFile: true }), /^Node/)
  assert.equal((3 * (m.minRttMs(2000) - m.minRttMs(30))).toFixed(1), '59.1')
})

test('Ex6 – koormus ja kulu', () => {
  const sample = { eventCount: 100000, percent: 5 }
  assert.deepEqual(monitor.sampling(sample), { still: 5000, naiveList: 5000, scaledList: 100000 })
  assert.equal(monitor.countingError(sample), 95)
  assert.equal(monitor.countingError({ ...sample, percent: 100 }), 0)
  const env = { startMin: 3, poolSize: 10, dbConnections: 50 }
  const cooldown = { outCooldownMin: 5, inCooldownMin: 10 }
  const rules = [{ min: 1, outCooldownMin: 0, inCooldownMin: 0 }, { min: 2, max: 4, ...cooldown }, { min: 2, max: 6, ...cooldown }]
  assert.deepEqual(rules.map(rule => monitor.reviewScaleRule(rule, env).problems.length), [4, 0, 1])
  assert.deepEqual([1, 500].map(n => monitor.instancesNeeded({ requestsPerSecond: n, perInstance: 100 })), [2, 6])
  assert.equal(monitor.doesScale({ sessionsInMemory: true }).scales, false)
  assert.equal(monitor.maxMonthCost({ max: 4, eurPerInstanceDay: 0.4 }), 48)
  assert.equal(monitor.spendPerMonth({ appServiceEurPerDay: 0.4, dbEurPerDay: 0.5, storageGb: 50, outputGb: 300 }).total, 44.1)
})
