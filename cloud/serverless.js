exports.BINDING_KINDS = ['päästik', 'sisend', 'väljund']
exports.TWO_SHAPES = [['ühendu', 'loe', 'koosta', 'salvesta', 'saada'], ['kirjelda sidumised', 'tagasta tulemused']]
exports.BINDING_LIMIT = 'Korduse korral kontrolli tellimuse tunnust.'
exports.makeFunction = ({ save, enqueue }) => async order => {
  const results = { ticket: { id: order.id }, message: { orderId: order.id } }
  await save(results.ticket)
  await enqueue(results.message)
  return results
}
exports.FREE_QUOTA = { calls: 1000000, seconds: 400000 }
exports.gbSeconds = ({ mb, ms, calls }) => {
  const memory = Math.ceil(mb / 128) * 128
  return memory / 1024 * Math.max(100, Math.ceil(ms)) / 1000 * calls
}
exports.costPerMonth = (job, prices) => {
  const calls = Math.max(0, job.calls - exports.FREE_QUOTA.calls)
  const seconds = Math.max(0, exports.gbSeconds(job) - exports.FREE_QUOTA.seconds)
  return calls * prices.perCall + seconds * prices.perSecond
}
exports.COLD_START_CURE = ['vähem sõltuvusi', 'Premium', 'Always Ready', 'püsiv server']
exports.EDGE_LIMIT = 'Kontrolli tööaja, kohaliku ketta ja ühenduste piiranguid.'
exports.suitableRuntime = ({ file, longCpu, database }) => file || longCpu || database ? 'Node' : 'edge'
