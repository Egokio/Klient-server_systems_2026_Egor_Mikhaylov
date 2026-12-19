const http = require('node:http')
const { randomUUID } = require('node:crypto')
const { withLimit, makeLogger } = require('./log')
const { makeMetrics } = require('./metrics')
const { makeShutdown } = require('./resilience')

// C16 eraldi kohalik Piletikassa. Ainult näidisandmed.
exports.createApp = ({ check = () => true, limit = 400, events = () => [], write } = {}) => {
  const log = makeLogger({ out: write })
  const metrics = makeMetrics()
  const server = http.createServer(async (req, res) => {
    const start = performance.now()
    const requestId = randomUUID()
    res.setHeader('X-Request-Id', requestId)
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    res.on('finish', () => {
      const ms = performance.now() - start
      metrics.add({ durationMs: ms, err: res.statusCode >= 500 })
      log(res.statusCode >= 500 ? 'error' : 'info', 'HTTP vastus', { requestId, status: res.statusCode, ms })
    })
    function send(status, body) {
      res.statusCode = status
      res.end(JSON.stringify(body))
    }
    if (shutdown.closing()) {
      res.setHeader('Connection', 'close')
      return send(503, 'sulgub')
    }
    if (req.url === '/health/alive') return send(200, 'alive')
    if (req.url === '/health/ready') {
      const probe = withLimit({ db: async () => { if (!await check()) throw Error('Andmebaas pole valmis') } }, limit)
      const state = { db: await probe.db().then(() => 'ok', () => 'broken') }
      return send(state.db === 'ok' ? 200 : 503, state)
    }
    if (req.url === '/metrics') return send(200, metrics.summary())
    if (req.url === '/events') {
      try { return send(200, await events()) }
      catch { return send(503, 'ajutiselt suletud') }
    }
    send(404, 'puudub')
  })
  const shutdown = makeShutdown({ server })
  return { server, shutdown }
}
if (require.main === module) {
  const { server, shutdown } = exports.createApp({ events: () => [{ id: 1, name: 'Kontsert' }] })
  server.listen(31616, '127.0.0.1')
  process.once('SIGINT', shutdown.close)
  process.once('SIGTERM', shutdown.close)
}
