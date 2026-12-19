exports.ACCESS_LEVELS = {
  privateBox: { byDefault: true, read: false, list: false },
  blob: { byDefault: false, read: true, list: false },
  container: { byDefault: false, read: true, list: true }
}
exports.LISTING_TRAP = 'Loetletavas konteineris nimi ei kaitse sisu.'
exports.THREE_WAYS = {
  accountKey: { toWhom: 'Kliendile mitte kunagi.' }, sas: { toWhom: 'Piiratud õigus kindla toimingu jaoks.' },
  identity: { toWhom: 'Teenuse hallatud identiteet.' }
}
exports.pickTier = ({ list, publicBox }) => !publicBox ? 'privateBox' : list ? 'container' : 'blob'
exports.makeSasPolicy = ({ activity, fileSizeMb = 0 }) => {
  if (activity === 'download') return { permissions: 'r', lengthMin: 5 }
  if (activity === 'upload') return { permissions: 'cw', lengthMin: fileSizeMb >= 25 ? 20 : 5 }
  throw new RangeError('Tundmatu tegevus')
}
exports.SAS_REVOCATION = 'Kontovõtmega loodud SAS-i saab vajadusel tühistada, kui vahetada konto võti.'
exports.STORAGE_TIERS = {
  hot: { days: 0, latency: 'kohe' }, cool: { days: 30, latency: 'kohe' },
  cold: { days: 90, latency: 'kohe' }, archive: { days: 180, latency: 'TUNDE taastamiseni' }
}
exports.actualRetention = (tier, days) => {
  const policy = exports.STORAGE_TIERS[tier]
  if (!policy) throw new RangeError('Tundmatu tase')
  return { billed: Math.max(policy.days, days), penalty: days < policy.days }
}
exports.pickStorageTier = ({ requestsPerMonth, ageInDays }) => {
  if (requestsPerMonth > 10 || ageInDays < 30) return 'hot'
  if (requestsPerMonth === 0 && ageInDays >= 180) return 'archive'
  return ageInDays >= 90 ? 'cold' : 'cool'
}
exports.storageCost = (gb, days, rate) => gb * days * rate / 30
exports.CONNECTION_LEVELS = [
  { level: 1, how: 'võtit ei pane koodi', secrets: 1 },
  { level: 2, how: 'keskkonnamuutuja', secrets: 1 },
  { level: 3, how: 'Key Vault', secrets: 1 },
  { level: 4, how: 'hallatud identiteet', secrets: 0 }
]
exports.bestConnection = ({ azureInside, keyVault }) => exports.CONNECTION_LEVELS[azureInside ? 3 : keyVault ? 2 : 1]
exports.maskSecret = value => String(value).replace(/(AccountKey|SharedAccessSignature|Password)=[^;]*/gi, '$1=***')
