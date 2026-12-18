exports.STUDENT_ACCOUNT = 'Üliõpilase krediit ei vaja kaarti. Krediidi lõppedes teenus peatub.'
exports.GROUP = 'Ühise elueaga ressursid samasse rühma'
exports.makeGroup = names => {
  const items = new Set(names)
  return { items, remove: name => items.delete(name), removeGroup: () => items.clear() }
}
// Õppenäide kasutab ainult ladina tähti.
exports.NAME_RULES = {
  group: /^(?!.*\.$)[a-zA-Z0-9_.()-]{1,90}$/,
  storage: /^[a-z0-9]{3,24}$/,
  app: /^(?!-)(?!.*-$)[a-zA-Z0-9-]{2,60}$/,
  vault: /^(?!.*--)[a-zA-Z][a-zA-Z0-9-]{1,22}[a-zA-Z0-9]$/
}
exports.checkName = (type, name) => exports.NAME_RULES[type].test(name)
exports.makeRegistry = taken => {
  const names = new Set(taken.map(name => name.toLowerCase()))
  return name => {
    const key = name.toLowerCase()
    if (names.has(key)) return false
    names.add(key)
    return true
  }
}
exports.ACRONYMS = { storage: 'st', group: 'rg', app: 'app', vault: 'kv' }
exports.makeName = (type, project, env) => {
  const name = [exports.ACRONYMS[type], project, env].join(type === 'storage' ? '' : '-').toLowerCase()
  if (!exports.checkName(type, name)) throw Error('Vigane nimi')
  return name
}
exports.CLEANUP_RULE = 'Enne rühma kustutamist kontrolli tellimust ja rühma sisu.'
// Ainult näidistekst. Käske ei käivitata.
exports.azCmd = (action, group) => {
  if (!/^[a-z0-9-]{1,90}$/.test(group)) throw Error('Vigane rühm')
  return {
    account: 'az account show', groups: 'az group list',
    create: 'az group create --location westeurope --name ' + group,
    list: 'az resource list --resource-group ' + group,
    remove: 'az group delete --name ' + group
  }[action]
}
