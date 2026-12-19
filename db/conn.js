const mysql = require('mysql2/promise')
const { readFileSync } = require('node:fs')

function readSettings(env = process.env) {
  const keys = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME']
  const missing = keys.filter(key => !env[key])
  if (missing.length) throw Error('Puuduvad keskkonnamuutujad: ' + missing.join(', '))
  const settings = {
    host: env.DB_HOST,
    port: Number(env.DB_PORT ?? 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME
  }
  if (!Number.isInteger(settings.port) || settings.port < 1 || settings.port > 65535) {
    throw new RangeError('Vigane DB_PORT')
  }
  if (env.DB_PUBLIC_KEY) settings.serverPublicKey = readFileSync(env.DB_PUBLIC_KEY, 'utf8')
  return settings
}

function makePool(settings = readSettings(), { size = 4 } = {}) {
  return mysql.createPool({
    ...settings,
    connectionLimit: size,
    waitForConnections: true,
    queueLimit: 150,
    dateStrings: true
  })
}

async function readEvent(pool, id) {
  const [rows] = await pool.execute('SELECT * FROM event WHERE id=?', [id])
  return rows[0] ?? null
}

const SORTABLE = { name: 'name', price: 'price', startsAt: 'starts_at', starts_at: 'starts_at', id: 'id' }
function buildOrderBy(field = 'startsAt', direction = 'ASC', qualified = false) {
  if (!Object.hasOwn(SORTABLE, field)) throw new RangeError('Vigane väli')
  const qualifier = qualified ? 'e.' : ''
  const order = String(direction).toUpperCase() === 'DESC' ? 'DESC' : 'ASC'
  const column = SORTABLE[field]
  const primary = qualifier + column + ' ' + order
  return 'ORDER BY ' + primary + (column === 'id' ? '' : ', ' + qualifier + 'id ASC')
}

function inClause(col, values) {
  if (!['event_id', 'id', 'seat_id'].includes(col)) throw new RangeError('Vigane veerg')
  return {
    sql: values.length ? col + ' IN (' + values.map(() => '?').join(', ') + ')' : '1 = 0',
    param: values
  }
}

function updateResult(result) {
  const found = result.affectedRows
  return { found, changed: result.changedRows, existing: found > 0 }
}

module.exports = { readSettings, makePool, readEvent, SORTABLE, buildOrderBy, inClause, updateResult }
