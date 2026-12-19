exports.ENVIRONMENTS = {
  development: { cache: 'off', err: 'virn' },
  staging: { cache: 'on', err: 'ainult id, mitte virn' },
  production: { cache: 'on', err: 'ainult id, mitte virn' }
}
exports.NODE_ENV_EFFECT = ['Express ei saada tootmises veapinu.', 'Vahemälu erineb arendusest.', 'Tootmises tasub logida vähem.']
exports.isAllowedDefault = name => ['PORT', 'LOG_LEVEL'].includes(name)
exports.readEnvConfig = env => {
  for (const key of ['DB_URL', 'SESSION_SECRET']) {
    if (!env[key]?.trim()) throw Error('Puudub ' + key)
  }
  const mode = env.NODE_ENV ?? 'development'
  if (!Object.hasOwn(exports.ENVIRONMENTS, mode)) throw new RangeError('Tundmatu NODE_ENV')
  const port = Number(env.PORT ?? 3000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new RangeError('Vigane port')
  return { env: mode, ...exports.ENVIRONMENTS[mode], port, level: env.LOG_LEVEL || 'info', db: env.DB_URL, secret: env.SESSION_SECRET }
}
exports.JOBS = ['application', 'database settings', 'os', 'updates', 'tls', 'proxy', 'process', 'backups', 'scaling']
exports.HOSTING = {
  vps: { yours: exports.JOBS },
  paas: { yours: ['application', 'backups'] },
  edge: { yours: ['application'] }
}
exports.jobsForYou = model => {
  const hosting = exports.HOSTING[model.toLowerCase()]
  if (!hosting) throw new RangeError('Tundmatu majutus')
  return { jobCount: hosting.yours.length, yours: hosting.yours }
}
exports.adviseHosting = ({ learningGoal, team, needsFilesystem }) => {
  if (learningGoal) return 'vps'
  if (!needsFilesystem && team === 1) return 'edge'
  return 'paas'
}
