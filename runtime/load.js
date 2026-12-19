exports.scannedRows = (rows, indexed, matches = 1) => indexed ? matches : rows
exports.indexGain = ({ rowCount, matchingRows = 1 }) => ({
  without: rowCount, withIndex: matchingRows, times: rowCount / Math.max(1, matchingRows)
})
exports.INDEX_COST = { writing: 'INSERT, UPDATE ja DELETE peavad indeksit uuendama.', storage: 'Indeks vajab kettaruumi.' }
exports.needsIndex = ({ rowCount, requestsPerDay, filters }) => {
  if (!filters) return { needed: false, reason: 'selle veeru järgi ei filtreerita' }
  const needed = rowCount >= 1000 && requestsPerDay >= 100
  return { needed, reason: needed ? 'sage päring suurest tabelist' : 'väike tabel või harv päring' }
}
exports.poolWaitMs = ({ requests, poolSize, requestMs }) => {
  const waves = Math.ceil(requests / poolSize)
  return { waves, totalMs: waves * requestMs, lastWaitMs: Math.max(0, waves - 1) * requestMs }
}
exports.POOL_RULE = 'Suurem kogum ei kiirenda päringut, vaid viib ummiku andmebaasi.'
exports.diagnosis = ({ poolWait, dbTimeMs, cpu }) => {
  if (!poolWait && !dbTimeMs && !cpu) return { bottleneck: 'none' }
  if (poolWait >= dbTimeMs && poolWait >= cpu) return { bottleneck: 'connection pool' }
  return { bottleneck: dbTimeMs >= cpu ? 'query' : 'application' }
}
exports.requestsTotal = ({ rowCount, inLoop }) => inLoop ? 1 + rowCount : 1
exports.findBreakingPoint = points => {
  const sorted = [...points].sort((a, b) => a.load - b.load)
  const baseP95 = sorted[0]?.p95 ?? 0
  return { baseP95, breakingPoint: sorted.find(point => point.p95 > 2 * baseP95)?.load ?? null,
    peak: sorted.at(-1)?.load ?? null }
}
exports.readResult = ({ p95, errorRatePercent }) => ({
  state: errorRatePercent >= 1 ? 'FAILING' : p95 >= 500 ? 'SLOW' : 'ok'
})
exports.LOAD_TEST_TRAP = 'Sama võtme kordamine mõõdab vahemälu.'
