function pageSettings({ search = '', page = 1, per = 10 } = {}) {
  if (typeof search !== 'string' || !Number.isSafeInteger(page) || !Number.isSafeInteger(per)
    || page < 1 || per < 1 || per > 200 || !Number.isSafeInteger((page - 1) * per)) {
    throw new RangeError('Vigane lehekülg')
  }
  return { search, per, offset: (page - 1) * per }
}

async function listWRONG(db, options = {}) {
  const { search, per, offset } = pageSettings(options)
  const [all] = await db.execute('SELECT * FROM event')
  const rows = all.filter(row => row.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at) || a.id - b.id)
  return { rows: rows.slice(offset, offset + per), total: rows.length }
}

async function list(db, options = {}) {
  const { search, per, offset } = pageSettings(options)
  const params = ['%' + search + '%']
  const [rows] = await db.execute(
    'SELECT * FROM event WHERE name LIKE ? ORDER BY starts_at, id LIMIT ? OFFSET ?',
    [...params, String(per), String(offset)]
  )
  const [counts] = await db.execute('SELECT COUNT(*) AS n FROM event WHERE name LIKE ?', params)
  return { rows, total: Number(counts[0].n) }
}

function cursorQuery({ afterStart, afterId, per = 10 } = {}) {
  pageSettings({ per })
  if ((afterStart == null) !== (afterId == null)) throw new RangeError('Kursor vajab kuupäeva ja id-d')
  const condition = afterStart == null ? '' : ' WHERE (starts_at > ? OR (starts_at = ? AND id > ?))'
  const param = afterStart == null ? [] : [afterStart, afterStart, afterId]
  return { sql: 'SELECT * FROM event' + condition + ' ORDER BY starts_at, id LIMIT ?', param: [...param, String(per)] }
}

function indexHelps(columns, queryColumns) {
  let columnsUsed = 0
  for (const column of columns) {
    if (!queryColumns.includes(column)) break
    columnsUsed++
  }
  return { uses: columnsUsed > 0, columnsUsed, full: columns.length > 0 && columnsUsed === columns.length }
}

const plans = {
  text: 'SELECT id FROM event WHERE name LIKE ?',
  range: 'SELECT id FROM event WHERE starts_at > ? ORDER BY starts_at',
  price: 'SELECT id FROM event ORDER BY price LIMIT 10',
  year: 'SELECT id FROM event WHERE YEAR(starts_at) = ?',
  month: 'SELECT id FROM event WHERE MONTH(starts_at) = ?',
  march: 'SELECT id FROM event WHERE starts_at >= ? AND starts_at < ?',
  exact: 'SELECT id FROM event WHERE starts_at = ?',
  day: 'SELECT id FROM event WHERE DATE(starts_at) = ?'
}
const whereNames = {
  'MONTH(starts_at) = ?': 'month',
  'YEAR(starts_at) = ?': 'year',
  'starts_at >= ? AND starts_at < ?': 'march',
  'name LIKE ?': 'text'
}

function explainPlan(row) {
  const { type, key, rows, Extra = '' } = row
  const warnings = []
  if (type === 'index') warnings.push('type=index on täielik indeksi lugemine.')
  if (type === 'ALL') warnings.push('Täielik tabeli lugemine.')
  if (/filesort/i.test(Extra)) warnings.push('Eraldi sortimine (filesort).')
  if (/temporary/i.test(Extra)) warnings.push('Ajutine tabel.')
  const uses = Boolean(key) && ['const', 'ref', 'eq_ref', 'range'].includes(type)
  if (!uses && !warnings.length) warnings.push('Indeksiotsingut ei ole.')
  return { type, key, rows, Extra, uses, ok: uses && warnings.length === 0, warnings }
}

async function indexUsed(db, name, params = []) {
  const plan = Object.hasOwn(whereNames, name) ? whereNames[name] : name
  if (!Object.hasOwn(plans, plan)) throw new RangeError('Tundmatu päring')
  const [rows] = await db.execute('EXPLAIN ' + plans[plan], params)
  return explainPlan(rows[0])
}

const COMBINED_QUERY = `SELECT COUNT(*) AS events,
  COALESCE(SUM(CASE WHEN starts_at > NOW() THEN 1 ELSE 0 END), 0) AS upcoming,
  COALESCE(SUM(CASE WHEN starts_at <= NOW() THEN 1 ELSE 0 END), 0) AS past,
  COALESCE(SUM(seat_count), 0) AS seats,
  COALESCE(SUM(seat_count * price), 0) AS potential_revenue FROM event`

module.exports = { listWRONG, list, cursorQuery, indexHelps, indexUsed, COMBINED_QUERY, explainPlan }
