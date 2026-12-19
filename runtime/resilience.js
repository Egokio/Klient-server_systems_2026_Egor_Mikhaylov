exports.RESTART = { rule: 'Taaskäivitus ostab aega, aga ei paranda viga.' }
exports.makeShutdown = ({ server, closeDependencies = async () => {}, limitMs = 1000 }) => {
  const pending = new Set()
  let closing = false
  return {
    closing: () => closing,
    started: id => pending.add(id),
    finished: id => pending.delete(id),
    pendingCount: () => pending.size,
    middleware(req, res, next) {
      if (!closing) return next()
      res.statusCode = 503
      res.setHeader('Connection', 'close')
      res.end('sulgub')
    },
    async close() {
      if (closing) return { already: true }
      closing = true
      const from = performance.now()
      await new Promise(resolve => {
        const timer = setTimeout(() => server.closeAllConnections(), limitMs)
        server.close(() => { clearTimeout(timer); resolve() })
      })
      const pendingLeft = pending.size
      await closeDependencies()
      return { waitedMs: Math.round(performance.now() - from), pendingLeft }
    }
  }
}
exports.makeCircuitBreaker = ({ threshold = 3, openMs = 1000 } = {}) => {
  let failures = 0, until = 0, probing = false
  return {
    state: () => Date.now() < until ? 'open' : failures >= threshold ? 'half-open' : 'closed',
    async call(operation) {
      if (Date.now() < until || probing) {
        const error = Error('Kaitselüliti on avatud')
        error.code = 'OPEN'
        throw error
      }
      if (failures >= threshold) probing = true
      try {
        const value = await operation()
        failures = 0
        return value
      } catch (error) {
        failures++
        if (failures >= threshold) until = Date.now() + openMs
        throw error
      } finally { probing = false }
    }
  }
}
exports.partiallyWorking = parts => ({
  shown: Object.values(parts).some(Boolean),
  missing: Object.keys(parts).filter(key => !parts[key])
})
