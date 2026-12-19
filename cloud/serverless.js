exports.BINDING_KINDS = { trigger: 'Funktsioonil on täpselt üks päästik.',
  input: 'Platvorm loeb sisendi.', output: 'Platvorm kirjutab väärtuse, mille tagastad.' }
exports.TWO_SHAPES = { byHand: ['ühendu', 'loe', 'koosta', 'salvesta', 'saada'],
  binding: ['kirjelda sidumised', 'tagasta tulemused'] }
exports.BINDING_LIMIT = 'Korduse korral idempotentsus on ikka sinu vastutus.'
exports.makeFunction = ({ trigger, inputs = [], outputs = [] }) => {
  if (!trigger) throw new RangeError('Puudub päästik')
  return {
    bindingCount: 1 + inputs.length + outputs.length,
    async start(input, handle) {
      const result = await handle(input)
      return Object.fromEntries(outputs.map(key => [key, result[key] ?? null]))
    }
  }
}
exports.FREE_QUOTA = { calls: 1000000, seconds: 400000 }
// L14 arvutusmudeli hinnad, mitte pilveteenuse hinnapakkumine.
exports.COST = { perCall: 0.0000002, perSecond: 0.000016 }
exports.gbSeconds = ({ memMb, lengthMs, calls }) =>
  Math.ceil(memMb / 128) * 128 / 1024 * Math.max(100, Math.ceil(lengthMs)) / 1000 * calls
exports.costPerMonth = job => {
  const gbs = exports.gbSeconds(job)
  const gbsOver = Math.max(0, gbs - exports.FREE_QUOTA.seconds)
  const callsOver = Math.max(0, job.calls - exports.FREE_QUOTA.calls)
  return { gbs, gbsOver, freeInside: !gbsOver && !callsOver,
    usd: gbsOver * exports.COST.perSecond + callsOver * exports.COST.perCall }
}
exports.COLD_START_CURE = {
  smaller_bundle: 'Kasuta vähem sõltuvusi.', premium: 'Kasuta tasulist plaani.',
  always_ready: 'Soe eksemplar maksab kogu aeg.', persistent: 'Püsiv server töötab pidevalt.'
}
exports.EDGE = { start: 'Isolaadi käivitus võtab millisekundid.', missing: ['fs ja failisüsteem', 'toored TCP net-pesad'] }
exports.EDGE_STORE = { r2: 'Objektihoidla ilma väljundliikluse tasuta.', d1: 'SQLite servas.', kv: 'Võtmeväärtuste hoidla.' }
exports.EDGE_LIMIT = 'Kood võib olla kasutaja lähedal, kuid andmed jäävad oma asukohta.'
exports.suitableRuntime = ({ needsFile, cpuMs = 0, usersWorldwide, requestsPerSecond = 0 }) => {
  if (needsFile || cpuMs > 50) return 'Node — App Service or Functions'
  if (usersWorldwide) return 'edge — V8 isolate near the user'
  return requestsPerSecond < 1 ? 'Functions on consumption plan' : 'App Service'
}
