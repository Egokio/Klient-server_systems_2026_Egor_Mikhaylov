const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readSettings, makePool, readEvent, buildOrderBy, inClause, updateResult } = require('../db/conn')

test('Ühenduse seaded kontrollitakse enne päringut', async () => {
  assert.throws(() => readSettings({}), /DB_HOST, DB_USER, DB_PASSWORD, DB_NAME/)
  const settings = readSettings({ DB_HOST: 'localhost', DB_USER: 'demo', DB_PASSWORD: 'demo', DB_NAME: 'oppe' })
  assert.equal(settings.port, 3306)
  const pool = makePool(settings, { size: 3 })
  assert.equal(pool.pool.config.connectionLimit, 3)
  assert.equal(pool.pool.config.waitForConnections, true)
  assert.equal(pool.pool.config.connectionConfig.dateStrings, true)
  await pool.end()
})

test('Päringud eristavad järjestust, argumente ja muutunud ridu', async () => {
  assert.equal(buildOrderBy('price', 'DESC'), 'ORDER BY price DESC, id ASC')
  assert.equal(buildOrderBy('name'), 'ORDER BY name ASC, id ASC')
  assert.throws(() => buildOrderBy('puudub'), RangeError)
  assert.deepEqual(inClause('id', [1, 2, 3]), { sql: 'id IN (?, ?, ?)', param: [1, 2, 3] })
  assert.deepEqual(inClause('id', []), { sql: '1 = 0', param: [] })
  assert.deepEqual(updateResult({ affectedRows: 1, changedRows: 0 }), { found: 1, changed: 0, existing: true })
  const pool = { async execute(sql, params) {
    assert.equal(sql, 'SELECT * FROM event WHERE id=?')
    return [params[0] === 1 ? [{ id: 1 }] : []]
  } }
  assert.deepEqual(await readEvent(pool, 1), { id: 1 })
  assert.equal(await readEvent(pool, 2), null)
})
