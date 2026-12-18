exports.CHANGES = ['koormus', 'privaatsus', 'seire', 'tõrked', 'taastamine']
exports.HEALTH_TRAP = 'Andmebaasi tõrge ei nõua rakenduse taaskäivitust.'
exports.withLimit = async (checks, ms = 400) => {
  const result = {}
  await Promise.all(Object.entries(checks).map(async ([name, check]) => {
    let timer
    try {
      const work = Promise.resolve().then(check)
      const timeout = new Promise(resolve => { timer = setTimeout(() => resolve(false), ms) })
      const ok = await (ms === null ? work : Promise.race([work, timeout]))
      result[name] = ok ? 'ok' : 'broken'
    } catch { result[name] = 'broken' }
    finally { clearTimeout(timer) }
  }))
  return result
}
exports.LEVELS = ['debug', 'info', 'warn', 'error']
exports.REQUIRED_FIELDS = ['time', 'level', 'requestId', 'status', 'ms']
exports.FORBIDDEN_FIELDS = ['password', 'authorization', 'card', 'email', 'cookie', 'token']
exports.adviseLevel = env => env === 'development' ? 'debug' : 'info'
exports.makeLogger = ({ level = 'info', write = console.log } = {}) => {
  return (kind, data) => {
    if (!exports.LEVELS.includes(kind) || exports.LEVELS.indexOf(kind) < exports.LEVELS.indexOf(level)) return
    if (!/^[0-9a-f-]{36}$/.test(data.requestId)) throw Error('Puudub päringu tunnus')
    if (!Number.isInteger(data.status) || !Number.isFinite(data.ms)) throw Error('Vigane mõõtmine')
    // Ainult lubatud väljad. Päised ja pesastatud objektid jäävad välja.
    write(JSON.stringify({ time: new Date().toISOString(), level: kind,
      requestId: data.requestId, status: data.status, ms: data.ms }))
  }
}
