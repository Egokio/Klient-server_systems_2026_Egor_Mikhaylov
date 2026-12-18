const express = require('express')
function createApp(mode, proxy) {
  const app = express()
  app.disable('x-powered-by')
  if (proxy) app.set('trust proxy', '127.0.0.1')
  app.get('/health', (req, res) => res.json({ ok: true }))
  app.get('/info', (req, res) => res.json({ ip: req.ip, protocol: req.protocol }))
  app.get('/proov', () => { throw Error('Proov') })
  app.use((err, req, res, next) => {
    const message = mode === 'development' ? 'Proov ebaõnnestus' : 'Serveri viga'
    res.status(500).type('text').send(message)
  })
  return app
}
module.exports = createApp
if (require.main === module) {
  const app = createApp(process.env.NODE_ENV, process.env.LOCAL_PROXY === 'yes')
  app.listen(31515, process.env.CONTAINER === 'yes' ? '0.0.0.0' : '127.0.0.1')
}
