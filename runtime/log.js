exports.CHANGES = {
  users: 'Kasutajate arv ja koormus võivad muutuda.',
  data: 'Päris kasutaja andmeid tuleb kaitsta.',
  network: 'Sõltuvused ei vasta alati õigel ajal.',
  faults: 'Küsimus pole kas, vaid millal tekib tõrge.',
  silence: 'Vaikus ei tähenda korrasolekut: keegi ei vaata.'
}
exports.HEALTH_TRAP = 'Andmebaasi tõrge viiks elusoleku kontrollis taaskäivituste tormiks.'
exports.withLimit = (dependencies, ms = 400) => Object.fromEntries(
  Object.entries(dependencies).map(([name, check]) => [name, async () => {
    if (ms === null) return check()
    let timer
    try {
      return await Promise.race([
        Promise.resolve().then(check),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Ajalõpp: ' + name)), ms)
        })
      ])
    } finally { clearTimeout(timer) }
  }])
)
exports.LEVELS = ['debug', 'info', 'warn', 'error']
exports.REQUIRED_FIELDS = ['at', 'level', 'message', 'requestId']
exports.FORBIDDEN_FIELDS = ['password', 'authorization', 'card', 'email', 'cookie', 'token', 'secret', 'set-cookie', 'session']
exports.adviseLevel = env => env === 'development' ? 'debug' : 'info'

const clean = (value, ancestors = new Set()) => {
  if (value === null || typeof value !== 'object') return value
  if (ancestors.has(value)) return '[ringviide]'
  ancestors.add(value)
  const result = Array.isArray(value) ? value.map(item => clean(item, ancestors)) :
    Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key, exports.FORBIDDEN_FIELDS.includes(key.toLowerCase()) ? '[eemaldatud]' : clean(item, ancestors)
    ]))
  ancestors.delete(value)
  return result
}
exports.makeLogger = ({ level = 'info', out = console.log, at = () => new Date() } = {}) => {
  return (kind, message, data = {}) => {
    if (!exports.LEVELS.includes(kind) || exports.LEVELS.indexOf(kind) < exports.LEVELS.indexOf(level)) return null
    if (typeof data.requestId !== 'string' || !data.requestId) throw Error('Puudub päringu tunnus')
    const row = { ...clean(data), at: at().toISOString(), level: kind, message }
    out(JSON.stringify(row))
    return row
  }
}
