exports.RESTART = 'Taaskäivitus annab aega. Põhjuse peab eraldi leidma.'
exports.makeShutdown = ({ server, limit = 1000 }) => {
  let closing = false
  return {
    closing: () => closing,
    stop() {
      closing = true
      return new Promise(resolve => {
        const timer = setTimeout(() => server.closeAllConnections(), limit)
        server.close(() => { clearTimeout(timer); resolve() })
      })
    }
  }
}
exports.makeCircuitBreaker = ({ call, threshold = 3, wait = 1000 }) => {
  let failures = 0, until = 0, probing = false
  return async () => {
    if (Date.now() < until || probing) return null
    if (failures >= threshold) probing = true
    try {
      const value = await call()
      failures = 0
      return value
    } catch {
      failures++
      if (failures >= threshold) until = Date.now() + wait
      return null
    } finally { probing = false }
  }
}
exports.partiallyWorking = parts => ({
  visible: !!parts.events,
  missing: Object.keys(parts).filter(key => !parts[key])
})
