exports.LAYERS = ['network', 'hardware', 'virtualization', 'operating system', 'runtime', 'code', 'data', 'access']
exports.MODELS = { iaas: 5, paas: 3, faas: 3, saas: 2 }
exports.ALWAYS_YOURS = ['data', 'access']
exports.yourLayers = model => {
  const count = exports.MODELS[model.toLowerCase()]
  if (!count) throw new RangeError('Tundmatu mudel')
  return count
}
exports.whoManages = (model, layer) => {
  const index = exports.LAYERS.indexOf(layer)
  if (index < 0) throw new RangeError('Tundmatu kiht')
  return index >= exports.LAYERS.length - exports.yourLayers(model) ? 'you' : 'provider'
}
exports.PAAS_VS_FAAS = { lifetime: 'Teenuse protsess püsib, funktsioon töötab kutsel.', invoice: 'Funktsiooni hind sõltub kutsete arvust ja kestusest.' }
exports.suitableModel = ({ own_os, readyMadeSolution, rareUse, persistentConnection }) => {
  if (own_os) return 'iaas'
  if (readyMadeSolution) return 'saas'
  return rareUse && !persistentConnection ? 'faas' : 'paas'
}
exports.SPEED_OF_LIGHT_KM_S = 200000
exports.minRttMs = km => Math.round(2 * km * 10000 / exports.SPEED_OF_LIGHT_KM_S) / 10

// Kaugused on L14 etteantud suurte ringjoonte järgi.
exports.REGIONS = {
  'sweden-central': { city: 'Gävle', km: 444, eu: true },
  'west-europe': { city: 'Amsterdam', km: 1458, eu: true },
  'north-europe': { city: 'Dublin', km: 2003, eu: true },
  'east-us': { city: 'Virginia', km: 7239, eu: false },
  'southeast-asia': { city: 'Singapur', km: 9269, eu: false }
}
exports.regionRtt = () => Object.entries(exports.REGIONS).map(([code, details]) => ({
  code, ...details, rttMs: exports.minRttMs(details.km)
})).sort((a, b) => a.km - b.km)
exports.TIERS = {
  zone: { protects: 'Kaitseb ühe hoone kao eest elektri või jahutuse rikke ajal.' },
  region: { protects: 'Katastroofitaluvus kogu piirkonna rikke korral: kui piirkond kaob kaheks tunniks, saab teises piirkonnas hoitud varukoopiast teenuse taastada.' }
}
exports.ZONE_LIMIT = 'Mitu tsooni kaitseb tsooni, mitte piirkonna eest.'
exports.isInEurope = code => {
  if (!Object.hasOwn(exports.REGIONS, code)) throw new RangeError('Tundmatu piirkond')
  return exports.REGIONS[code].eu
}
exports.pickRegion = ({ personalData }) => {
  const choices = exports.regionRtt().filter(region => !personalData || exports.isInEurope(region.code))
  return { ...choices[0], inChoice: choices.length }
}
exports.BACKUP_RULE = 'Varukoopia asukoht on sama juriidiline küsimus.'
