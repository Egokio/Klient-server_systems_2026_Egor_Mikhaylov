exports.STUDENT_ACCOUNT = {
  card: 'Pangakaarti EI OLE vaja.', atEnd: 'Krediidi lõppedes teenused PEATUVAD.',
  free_tiers: ['App Service', 'Functions', 'Storage', 'andmebaas']
}
exports.GROUP = {
  region: 'Piirkond ütleb METAANDMETE asukoha.', rule: 'Üks rühm tähendab üks katsetus.'
}
exports.makeGroup = resources => {
  const active = new Set(resources.map(item => item.name))
  return {
    deleteOneByOne(names) { for (const name of names) active.delete(name); return [...active] },
    deleteGroup() { active.clear(); return [...active] },
    aliveCount: () => active.size
  }
}
exports.NAME_RULES = {
  resourceGroup: { min: 1, max: 90, form: /^(?!.*\.$)[a-zA-Z0-9_.()-]+$/, global: false },
  storageAccount: { min: 3, max: 24, form: /^[a-z0-9]+$/, global: true, why: 'Nimi on osa domeenist.' },
  webApp: { min: 2, max: 60, form: /^(?!-)(?!.*-$)[a-zA-Z0-9-]+$/, global: true },
  keyVault: { min: 3, max: 24, form: /^(?!.*--)[a-zA-Z][a-zA-Z0-9-]*[a-zA-Z0-9]$/, global: true }
}
exports.checkName = (type, name) => {
  const rule = exports.NAME_RULES[type]
  if (!rule) throw new RangeError('Tundmatu ressursi tüüp')
  const errors = []
  if (name.length < rule.min || name.length > rule.max) errors.push('pikkus ' + name.length)
  if (!rule.form.test(name)) errors.push('lubamatu märk')
  return { ok: !errors.length, errors }
}
exports.makeRegistry = taken => {
  const active = new Set(taken.map(name => name.toLowerCase()))
  return { attempt(name) {
    const key = name.toLowerCase()
    const free = !active.has(key)
    active.add(key)
    return { free }
  } }
}
exports.ACRONYMS = {
  'north-europe': 'neu', 'west-europe': 'weu', 'sweden-central': 'swc',
  resourceGroup: 'rg', storageAccount: 'st', webApp: 'app', keyVault: 'kv'
}
exports.makeName = ({ type, project, env, region }) => {
  const prefix = exports.ACRONYMS[type], area = exports.ACRONYMS[region]
  if (!prefix || !area) throw new RangeError('Tundmatu tüüp või piirkond')
  const parts = [prefix, project, env, area]
  const name = parts.join(type === 'storageAccount' ? '' : '-').toLowerCase()
  return { name, ...exports.checkName(type, name) }
}
exports.CLEANUP_RULE = 'Enne az group delete käsku kontrolli tellimust ja rühma sisu.'
exports.azCmd = (action, { group, region, name, keys } = {}) => {
  // Näidiskäsud. Rakendus ei käivita käske ega kuva võtit.
  const allowed = (value, label) => {
    if (!/^[a-zA-Z0-9_-]+$/.test(value ?? '')) throw new RangeError('Vigane ' + label)
    return value
  }
  switch (action) {
    case 'account': return 'az account show'
    case 'group': return 'az group create --name ' + allowed(group, 'rühm') + ' --location ' + allowed(region, 'piirkond')
    case 'storage': return 'az storage account create --name ' + allowed(name, 'nimi') +
      ' --resource-group ' + allowed(group, 'rühm') + ' --location ' + allowed(region, 'piirkond') + ' --sku Standard_LRS'
    case 'settings':
      if (!Array.isArray(keys) || !keys.length) throw new RangeError('Puuduvad võtmete nimed')
      return 'az webapp config appsettings set --name ' + allowed(name, 'nimi') + ' --resource-group ' +
        allowed(group, 'rühm') + ' --settings @secret-settings.json'
    case 'remove': return 'az group delete --name ' + allowed(group, 'rühm') + ' --yes --no-wait'
    default: throw new RangeError('Tundmatu käsk')
  }
}
