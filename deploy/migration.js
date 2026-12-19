exports.makeApplier = ({ request, log = () => {} }) => {
  const init = () => request('CREATE TABLE IF NOT EXISTS deployment_versions (version_number INTEGER PRIMARY KEY)')
  async function done() {
    await init()
    return (await request('SELECT version_number FROM deployment_versions ORDER BY version_number'))
      .map(row => Number(row.version_number))
  }
  return {
    done,
    async apply(migrations) {
      const completed = new Set(await done())
      const applied = []
      let skippedOnes = 0
      for (const migration of migrations) {
        if (completed.has(migration.number)) { skippedOnes++; continue }
        for (const sql of migration.up) await request(sql)
        await request('INSERT INTO deployment_versions (version_number) VALUES (?)', [migration.number])
        completed.add(migration.number)
        applied.push(migration.number)
        log('Rakendatud: ' + migration.name)
      }
      return { applied, skippedOnes }
    },
    async rollback(migration) {
      if (!migration.down?.length) throw Error('Migratsioonil ei ole tagasiteed')
      if (!(await done()).includes(migration.number)) return false
      for (const sql of migration.down) await request(sql)
      await request('DELETE FROM deployment_versions WHERE version_number = ?', [migration.number])
      return true
    }
  }
}
exports.EXPAND_CONTRACT = ['lisa veerg', 'kirjuta mõlemasse ja kopeeri andmed', 'loe uuest', 'eemalda vana']
exports.isSafeDuringDeploy = sql => {
  const normalized = sql.trim()
  const safe = /^ALTER TABLE \w+ ADD COLUMN \w+ [A-Z]+(?:\(\d+\))? NULL;?$/i.test(normalized)
  const reason = /^DROP TABLE/i.test(normalized) ? 'Vana kood vajab tabelit, mida ei ole.' :
    'Muudatus ei või vana koodi juurutuse ajal katkestada.'
  return { safe, reasons: safe ? [] : [reason] }
}
exports.rollbackKind = migration => {
  if (!migration.down?.length) return 'NONE — the only way is forward'
  return migration.up.some(sql => /\bDROP\s+(COLUMN|TABLE)\b/i.test(sql)) ? 'PARTIAL — structure comes back, data does not' : 'FULL'
}
exports.CODE_ROLLBACK_LIMIT = 'Koodi rollback ei tühista migratsiooni.'
exports.deployOrder = ({ migrationHasExpand }) => migrationHasExpand ? ['migration', 'new code'] : ['new code', 'migration']
