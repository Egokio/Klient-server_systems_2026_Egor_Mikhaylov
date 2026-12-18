const { createHash } = require('node:crypto')
exports.RED = ['sagedus', 'veamäär', 'kestus']
exports.FOUR_SIGNALS = [...exports.RED, 'küllastus']
exports.makeMetrics = () => {
  const samples = []
  const start = performance.now()
  let total = 0, errors = 0
  return {
    add(ms, status = 200) {
      total++
      if (status >= 500) errors++
      if (samples.length === 1000) samples.shift()
      samples.push(ms)
    },
    summary() {
      const sorted = [...samples].sort((a, b) => a - b)
      const n = sorted.length
      const percentile = p => sorted[Math.ceil(n * p) - 1] ?? 0
      return { total, errors, rate: errors / (total || 1),
        perSecond: total * 1000 / Math.max(1, performance.now() - start),
        mean: sorted.reduce((sum, x) => sum + x, 0) / (n || 1),
        p50: percentile(0.5), p95: percentile(0.95), p99: percentile(0.99) }
    }
  }
}
exports.shouldAlert = ({ total, errors }) => total >= 20 && errors / total >= 0.1
exports.fingerprint = err => {
  const text = err.message.replace(/[a-f0-9-]{8,}/gi, '#').replace(/\d+/g, '#')
  return createHash('sha256').update(err.name + ':' + text).digest('hex').slice(0, 16)
}
exports.CONTEXT = ['status']
exports.cleanContext = data => Number.isInteger(data.status) ? { status: data.status } : {}
exports.makeErrorReporter = ({ send, limit = 3 }) => {
  const groups = new Map()
  return { groups, report(error, context = {}) {
    const id = exports.fingerprint(error)
    if (!groups.has(id) && groups.size >= 100) return
    const count = (groups.get(id) || 0) + 1
    groups.set(id, count)
    if (count <= limit) send({ id, ...exports.cleanContext(context) })
  } }
}
