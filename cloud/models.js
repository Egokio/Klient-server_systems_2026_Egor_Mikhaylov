exports.LAYERS = ['andmed', 'ligipääs', 'kood', 'käituskeskkond', 'operatsioonisüsteem', 'riistvara']
exports.whoManages = (model, layer) => {
  const count = { IaaS: 5, PaaS: 3, FaaS: 3, SaaS: 2 }
  if (!exports.LAYERS.includes(layer) || !Object.hasOwn(count, model)) throw Error('Tundmatu kiht või mudel')
  return exports.LAYERS.indexOf(layer) < count[model] ? 'you' : 'provider'
}
exports.PAAS_VS_FAAS = 'Veebiteenus töötab pidevalt. Tarbimispõhine funktsioon töötab kutse ajal.'
exports.suitableModel = ({ os, ready, persistent, trigger }) => {
  if (os) return 'IaaS'
  if (ready) return 'SaaS'
  return trigger && !persistent ? 'FaaS' : 'PaaS'
}
exports.SPEED_OF_LIGHT_KM_S = 200000
exports.minRttMs = km => 2 * km * 1000 / exports.SPEED_OF_LIGHT_KM_S
// Kaugused on tuletatud C14 näite aegadest.
exports.regions = personal => [ ['Gävle', 440, true], ['Amsterdam', 1460, true],
  ['Dublin', 2000, true], ['Virginia', 7240, false], ['Singapur', 9270, false] ]
  .filter(row => !personal || row[2]).sort((a, b) => a[1] - b[1])
exports.BACKUP_RULE = 'Kontrolli ka varukoopia piirkonda ja ligipääsu.'
