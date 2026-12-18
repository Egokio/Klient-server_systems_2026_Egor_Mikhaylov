exports.scannedRows = (rows, indexed, matches) => indexed ? matches : rows
exports.indexGain = (before, after) => before / after
exports.INDEX_COST = 'Indeks vajab ruumi ja iga muudatus uuendab ka indeksit.'
exports.needsIndex = ({ filtered, selective, frequent }) => filtered && selective && frequent
exports.poolWaitMs = ({ position, pool, duration }) => Math.floor((position - 1) / pool) * duration
exports.POOL_RULE = 'Kogum piirab korraga töötavaid päringuid.'
exports.diagnosis = ({ queue, query, app }) => {
  if (queue >= query && queue >= app) return 'järjekord'
  return query >= app ? 'päring' : 'rakendus'
}
exports.requestsTotal = ({ rows, joined }) => joined ? 1 : 1 + rows
exports.findBreakingPoint = (points, limit) => points.find(point => point.p95 > limit)
exports.readResult = (point, limit) => point.p95 > limit ? 'üle piiri' : 'korras'
exports.LOAD_TEST_TRAP = 'Sama võtme kordamine võib mõõta ainult vahemälu.'
