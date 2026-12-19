const { createHash } = require('node:crypto')
exports.RED = ['rate', 'errors', 'duration']
exports.FOUR_SIGNALS = [...exports.RED, 'saturation']
exports.makeMetrics = () => {
  const samples = []
  const start = performance.now()
  let requests = 0, errorCount = 0
  return {
    add({ durationMs, err = false }) {
      requests++
      if (err) errorCount++
      if (samples.length === 1000) samples.shift()
      samples.push(durationMs)
    },
    summary() {
      const sorted = [...samples].sort((a, b) => a - b)
      const n = sorted.length
      const percentile = p => Math.round(sorted[Math.ceil(n * p) - 1] ?? 0)
      return { requests, errorCount, errorRatePercent: 100 * errorCount / (requests || 1),
        perSecond: requests * 1000 / Math.max(1, performance.now() - start),
        average: Math.round(sorted.reduce((sum, x) => sum + x, 0) / (n || 1)),
        p50: percentile(0.5), p95: percentile(0.95), p99: percentile(0.99), max: sorted[n - 1] ?? 0 }
    }
  }
}
exports.shouldAlert = ({ requests, errorRatePercent, p95 }) => {
  if (requests < 20) return { warnOn: false, reason: 'Liiga vähe päringuid' }
  if (errorRatePercent >= 10) return { warnOn: true, reason: 'Veamäär ' + errorRatePercent + '%' }
  if (p95 >= 500) return { warnOn: true, reason: 'p95 ' + p95 + ' ms' }
  return { warnOn: false, reason: 'Mõõdikud on piirides' }
}
exports.fingerprint = err => {
  const text = err.message.replace(/[a-f0-9-]{8,}/gi, '#').replace(/\d+/g, '#')
  return createHash('sha256').update([err.name, err.where, text].join(':')).digest('hex').slice(0, 16)
}
exports.CONTEXT = ['requestId', 'route', 'userId', 'status']
exports.cleanContext = data => Object.fromEntries(exports.CONTEXT
  .filter(key => ['string', 'number'].includes(typeof data[key])).map(key => [key, data[key]]))
exports.makeErrorReporter = ({ send, limitPerMinute = 3, at = Date.now }) => {
  const groups = new Map()
  let sent = 0
  return {
    groupCount: () => groups.size,
    times: id => groups.get(id)?.count ?? 0,
    sent: () => sent,
    report(error, context = {}) {
      const id = exports.fingerprint(error)
      if (!groups.has(id) && groups.size >= 100) return
      const now = at()
      const group = groups.get(id) ?? { count: 0, since: now, sent: 0 }
      if (now - group.since >= 60_000) {
        group.since = now
        group.sent = 0
      }
      group.count++
      groups.set(id, group)
      if (group.sent < limitPerMinute) {
        send({ id, ...exports.cleanContext(context) })
        group.sent++
        sent++
      }
    }
  }
}
