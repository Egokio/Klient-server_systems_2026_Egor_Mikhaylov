exports.makeApplier = db => {
  db.exec('CREATE TABLE IF NOT EXISTS versions (id INTEGER PRIMARY KEY)')
  const done = id => !!db.prepare('SELECT id FROM versions WHERE id=?').get(id)
  function change(m, back) {
    if (done(m.id) !== back) return false
    if (back && !m.down) throw Error('Tagasiteed ei ole')
    db.exec('BEGIN')
    try {
      db.exec(back ? m.down : m.up)
      if (back) db.prepare('DELETE FROM versions WHERE id=?').run(m.id)
      else db.prepare('INSERT INTO versions VALUES (?)').run(m.id)
      db.exec('COMMIT')
      return true
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  return { done, apply: m => change(m, false), rollback: m => change(m, true) }
}
exports.EXPAND_CONTRACT = ['lisa veerg', 'kirjuta mõlemasse ja kopeeri andmed', 'loe uuest', 'eemalda vana']
exports.isSafeDuringDeploy = sql => /^ALTER TABLE \w+ ADD COLUMN \w+ (TEXT|INTEGER) NULL;?$/i.test(sql.trim())
exports.rollbackKind = m => !m.down ? 'NONE' : m.losesData ? 'PARTIAL' : 'FULL'
exports.CODE_ROLLBACK_LIMIT = 'Koodi vahetus ei taasta andmeid.'
exports.deployOrder = sql => exports.isSafeDuringDeploy(sql) ? ['skeem', 'kood'] : ['kontrolli vana koodi', 'oota']
