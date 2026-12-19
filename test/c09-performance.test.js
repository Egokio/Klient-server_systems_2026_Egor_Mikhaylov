const { test } = require('node:test')
const assert = require('node:assert/strict')
const p = require('../db/performance')

test('Kursor ja lehekülg kasutavad stabiilset järjekorda ning päringu argumente', async () => {
  const first = p.cursorQuery({ per: 5 })
  assert.match(first.sql, /ORDER BY starts_at, id LIMIT/)
  assert.deepEqual(first.param, ['5'])
  const next = p.cursorQuery({ afterStart: '2026-03-01', afterId: 7, per: 5 })
  assert.deepEqual(next.param, ['2026-03-01', '2026-03-01', 7, '5'])
  assert.match(next.sql, /starts_at = \? AND id > \?/)
  const mock = { execute: async (sql, args) => {
    if (sql.includes('COUNT')) {
      assert.deepEqual(args, ['%Proov%'])
      return [[{ n: 12 }]]
    }
    assert.deepEqual(args, ['%Proov%', '5', '5'])
    return [[{ id: 8 }]]
  } }
  assert.deepEqual(await p.list(mock, { search: 'Proov', page: 2, per: 5 }), { rows: [{ id: 8 }], total: 12 })
})

test('EXPLAIN eristab otsingut, kogu indeksi läbimist ja vahetabelit', async () => {
  assert.deepEqual(p.indexHelps(['a', 'b', 'c'], ['a', 'c']), { uses: true, columnsUsed: 1, full: false })
  assert.deepEqual(p.indexHelps(['a', 'b'], ['b']), { uses: false, columnsUsed: 0, full: false })
  assert.equal(p.explainPlan({ type: 'index', key: 'ix', rows: 100 }).ok, false)
  assert.equal(p.explainPlan({ type: 'ref', key: 'ix', Extra: 'Using temporary' }).ok, false)
  const mock = { execute: async (sql, args) => {
    assert.match(sql, /^EXPLAIN SELECT id FROM event WHERE starts_at >= \?/);
    assert.deepEqual(args, ['2026-03-01', '2026-04-01'])
    return [[{ type: 'range', key: 'ix_event_starts_at' }]]
  } }
  assert.equal((await p.indexUsed(mock, 'starts_at >= ? AND starts_at < ?', ['2026-03-01', '2026-04-01'])).uses, true)
})
