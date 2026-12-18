exports.ACCESS_LEVELS = ['private', 'blob', 'container']
exports.LISTING_TRAP = 'Konteineri avalik loetelu näitab nimesid.'
exports.THREE_WAYS = ['konto võti', 'SAS', 'hallatud identiteet']
exports.pickTier = ({ list, publicFile }) => {
  if (!publicFile) return 'private'
  return list ? 'container' : 'blob'
}
exports.makeSasPolicy = (permission, minutes, now = Date.now()) => {
  if (!['r', 'w'].includes(permission) || !Number.isInteger(minutes) || minutes < 1 || minutes > 15) {
    throw Error('Kontrolli õigust ja kestust')
  }
  return { permissions: permission, expiresOn: new Date(now + minutes * 60000) }
}
exports.STORAGE_TIERS = { hot: 0, cool: 30, cold: 90, archive: 180 }
exports.actualRetention = (tier, days) => Math.max(exports.STORAGE_TIERS[tier], days)
exports.storageCost = (gb, days, rate) => gb * days * rate / 30
exports.CONNECTION_LEVELS = ['võti koodis on keelatud', 'keskkonnamuutuja', 'Key Vault', 'hallatud identiteet']
exports.connection = inAzure => inAzure ? 'hallatud identiteet' : 'arendaja Entra ID'
exports.logInfo = settings => ({ method: exports.connection(settings.inAzure) })
