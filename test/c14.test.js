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
    assert.deepEqual(own.slice(0, 2), ['andmed', 'ligipääs'])
  }
  assert.equal(m.suitableModel({ persistent: true, trigger: true }), 'PaaS')
  assert.equal(m.regions(true).length, 3)
  assert.deepEqual(m.regions(false).map(row => m.minRttMs(row[1])), [4.4, 14.6, 20, 72.4, 92.7])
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
  const group = r.makeGroup(['app', 'plan', 'db', 'storage', 'appi'])
  for (const name of ['app', 'plan', 'db', 'storage']) group.remove(name)
  assert.deepEqual([...group.items], ['appi'])
  group.removeGroup()
  assert.equal(group.items.size, 0)
  for (const type of ['group', 'app', 'vault', 'storage']) {
    assert.ok(r.checkName(type, r.makeName(type, 'pilet', 'dev')))
  }
  for (const [type, name] of [['app', '-app'], ['storage', 'St'], ['storage', 'st-a'], ['vault', 'a--b'], ['group', 'rg.']]) {
    assert.equal(r.checkName(type, name), false)
  }
  const reserve = r.makeRegistry(['vana'])
  assert.equal(reserve('vana'), false)
  assert.ok(reserve('uus'))
  assert.equal(reserve('UUS'), false)
  for (const action of ['account', 'groups', 'create', 'list', 'remove']) assert.ok(r.azCmd(action, 'rg-pilet-dev').startsWith('az '))
})

test('Ex3 – pesad, võrk ja varukoopia', async () => {
  const site = require('../cloud/appservice.json').resources[0]
  assert.equal(site.properties.httpsOnly, true)
  assert.equal(site.properties.publicNetworkAccess, 'Disabled')
  assert.equal(site.properties.siteConfig.healthCheckPath, '/api/health')
  const slots = {
    prod: { VERSION: 'v1', DB_HOST: 'prod.mysql', DB_NAME: 'pilet', MODE: 'prod' },
    stage: { VERSION: 'v2', DB_HOST: 'test.mysql', DB_NAME: 'test', MODE: 'dev' }
  }
  const sticky = ['DB_HOST', 'DB_NAME', 'MODE']
  assert.throws(() => h.readSettings({}, sticky))
  const preview = h.swapPreview(slots, [])
  assert.equal(Object.keys(preview).filter(key => preview[key] !== slots.prod[key]).length, 4)
  h.makeSlots(slots, sticky).swap()
  assert.equal(slots.prod.VERSION, 'v2')
  assert.equal(slots.prod.DB_HOST, 'prod.mysql')
  assert.equal(h.allowed('192.0.2.2', ['192.0.2.1']), false)
  assert.ok(h.allowed('192.0.2.2', ['192.0.2.1', '192.0.2.2']))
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
  assert.deepEqual(Object.keys(b.STORAGE_TIERS).map(tier => b.actualRetention(tier, 2)), [2, 30, 90, 180])
  assert.equal(b.storageCost(1, 2, 0.0179).toFixed(6), '0.001193')
  assert.equal(b.pickTier({}), 'private')
  assert.deepEqual(b.logInfo({ inAzure: true, key: crypto.randomUUID() }), { method: 'hallatud identiteet' })
})

test('Ex4 – Azurite', { skip: process.env.C14_BLOB !== 'yes' }, async () => {
  const { BlobServiceClient, BlobSASPermissions } = require('@azure/storage-blob')
  const service = BlobServiceClient.fromConnectionString('UseDevelopmentStorage=true')
  assert.equal(new URL(service.url).hostname, '127.0.0.1')
  const data = Buffer.from('Piletikassa')
  for (const level of b.ACCESS_LEVELS) {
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
        const policy = b.makeSasPolicy(permission, 5, time)
        const url = await file.generateSasUrl({ ...policy, permissions: BlobSASPermissions.parse(permission) })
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
  const tickets = [], messages = []
  const run = f.makeFunction({ save: x => tickets.push(x), enqueue: x => messages.push(x) })
  await run({ id: 1 })
  assert.deepEqual(tickets, [{ id: 1 }])
  assert.deepEqual(messages, [{ orderId: 1 }])
  const job = { ms: 200, calls: 1000000 }
  assert.equal(f.gbSeconds({ ...job, mb: 128 }), 25000)
  assert.equal(f.gbSeconds({ ...job, mb: 512 }), 100000)
  assert.equal(f.suitableRuntime({ file: true }), 'Node')
  assert.equal((3 * (m.minRttMs(2000) - m.minRttMs(30))).toFixed(1), '59.1')
})

test('Ex6 – koormus ja kulu', () => {
  const rows = Array(5000).fill({ itemCount: 20 })
  assert.deepEqual(monitor.sampling(rows), { naive: 5000, total: 100000 })
  assert.equal(monitor.countingError(5000, 100000), 95)
  assert.equal(monitor.countingError(5000, 5000), 0)
  const env = { pool: 10, limit: 50 }
  const rules = [{ min: 1 }, { min: 2, max: 4, cooldown: 5 }, { min: 2, max: 6, cooldown: 5 }]
  assert.deepEqual(rules.map(rule => monitor.reviewScaleRule(rule, env).length), [4, 0, 1])
  assert.deepEqual([1, 500].map(n => monitor.instancesNeeded(n, 100)), [2, 6])
  assert.deepEqual(monitor.doesScale({ session: 'local' }), ['session'])
  const max = monitor.maxMonthCost(4, 0.1623)
  console.log('EUR', max.toFixed(2), monitor.spendPerMonth(max, 150, 0.0793).toFixed(2))
})
