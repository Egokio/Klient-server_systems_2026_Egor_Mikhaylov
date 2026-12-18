exports.ENVIRONMENTS = ['development', 'staging', 'production']
exports.NODE_ENV_EFFECT = 'Express peidab tootmises vea tehnilised üksikasjad.'
exports.isAllowedDefault = name => ['PORT', 'LOG_LEVEL'].includes(name)
exports.readEnvConfig = env => {
  for (const key of ['DB_URL', 'SESSION_SECRET']) {
    if (!env[key]?.trim()) throw Error('Puudub ' + key)
  }
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Vigane port')
  return { port, level: env.LOG_LEVEL || 'info', db: env.DB_URL, secret: env.SESSION_SECRET }
}
exports.JOBS = ['kood', 'andmebaasi ühendus', 'OS', 'uuendused', 'TLS', 'proxy', 'käivitamine', 'logiteenus', 'skaleerimine']
exports.HOSTING = { VPS: 9, PaaS: 2, edge: 1 }
exports.jobsForYou = model => exports.JOBS.slice(0, exports.HOSTING[model])
exports.adviseHosting = ({ learnServer, staticSite }) => {
  if (learnServer) return 'VPS'
  return staticSite ? 'edge' : 'PaaS'
}
