const { isIP } = require('node:net')
exports.SETTINGS_PLACE = { local: 'Kohalik keskkond', cloud: 'App Service seadistus',
  secret: 'KeyVault viide; kõik loetakse process.env kaudu.' }
exports.readSettings = (env, required) => {
  const values = {}
  for (const name of required) {
    if (!env[name]?.trim()) throw Error('Puudub ' + name + ': käivitus katkeb')
    values[name] = env[name]
  }
  return values
}
exports.SLOTS = { cost: 'Tasuta astmel EI OLE pesasid.' }
exports.STICKY = ['DB_HOST', 'DB_NAME', 'ENVIRONMENT']
exports.swapPreview = ({ production, staging }, sticky) =>
  [...new Set([...Object.keys(production), ...Object.keys(staging)])]
    .filter(setting => !sticky.includes(setting) && production[setting] !== staging[setting])
    .map(setting => ({ setting, from: production[setting], to: staging[setting] }))
exports.ipToNumber = ip => {
  if (isIP(ip) !== 4) throw new RangeError('Vigane IPv4')
  return ip.split('.').reduce((n, octet) => n * 256 + Number(octet), 0)
}
exports.ipAllowed = (ip, rules) => {
  const candidate = exports.ipToNumber(ip)
  const rule = rules.find(({ from, end }) => exports.ipToNumber(from) <= candidate && candidate <= exports.ipToNumber(end))
  return { allowed: Boolean(rule), rule: rule?.name ?? null }
}
exports.AZURE_RULE_TRAP = 'Erandit võivad kasutada kõik Azure kliendid, mitte ainult minu rakendus.'
exports.REAL_FIX = 'Kasuta privaatset otspunkti: andmebaas ei ole avalikus võrgus.'
exports.BACKUP = { whereTo: 'Taastamine loob UUE serveri.', check: 'Võrdle skeemi ja andmeid enne üleminekut.' }
