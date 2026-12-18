exports.SETTINGS_PLACE = 'Kohalik keskkond, App Service või Key Vaulti viide jõuab process.env kaudu.'
exports.readSettings = (env, required) => {
  const settings = {}
  for (const name of required) {
    if (!env[name]) throw Error('Puudub ' + name)
    settings[name] = env[name]
  }
  return settings
}
exports.swapPreview = ({ prod, stage }, sticky) => {
  const next = { ...stage }
  for (const key of sticky) next[key] = prod[key]
  return next
}
exports.makeSlots = (slots, sticky) => ({
  swap() {
    const prod = exports.swapPreview(slots, sticky)
    slots.stage = exports.swapPreview({ prod: slots.stage, stage: slots.prod }, sticky)
    slots.prod = prod
  }
})
exports.AZURE_RULE_TRAP = 'Kõik Azure’i kliendid võivad võrgu tasemel ligi pääseda.'
exports.REAL_FIX = 'Privaatne otspunkt ja suletud avalik võrk'
exports.allowed = (address, allowedAddresses) => allowedAddresses.includes(address)
exports.BACKUP = 'Taasta uude serverisse ja võrdle andmeid.'
