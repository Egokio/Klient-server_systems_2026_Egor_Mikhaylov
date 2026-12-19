exports.recoveryDrill = ({ daysSinceLastDrill, measuredRtoMin, allowedRtoMin, backupAgeHours }) => {
  const findings = []
  if (daysSinceLastDrill == null || daysSinceLastDrill > 90) findings.push('Proovimata koopia EI OLE varukoopia.')
  if (measuredRtoMin > allowedRtoMin) findings.push(measuredRtoMin + ' min > lubatud ' + allowedRtoMin + ' min')
  if (backupAgeHours == null || backupAgeHours > 24) findings.push('Viimane varukoopia on liiga vana.')
  return { ok: !findings.length, findings }
}
exports.PATH = [
  { name: 'DNS ja TLS', lecture: 'L04', ms: 60 },
  { name: 'proxy', lecture: 'L15', ms: 10 },
  { name: 'marsruut', lecture: 'L06', ms: 5 },
  { name: 'õigused', lecture: 'L11', ms: 10 },
  { name: 'valideerimine', lecture: 'L12', ms: 5 },
  { name: 'db', lecture: 'L09', ms: 40 },
  { name: 'vastus', lecture: 'L07', ms: 10 },
  { name: 'renderdus', lecture: 'L02', ms: 60 }
]
exports.budget = () => {
  const largest = exports.PATH.reduce((largest, step) => step.ms > largest.ms ? step : largest)
  return { steps: exports.PATH.length, total: exports.PATH.reduce((sum, step) => sum + step.ms, 0),
    largest: largest.name, largestMs: largest.ms }
}
exports.fitsBudget = (times, limit = exports.budget().total) => {
  const total = Object.values(times).reduce((sum, ms) => sum + ms, 0)
  const fits = total <= limit
  const placeToFix = fits ? null : Object.keys(times).sort((a, b) => times[b] - times[a])[0]
  return { total, fits, placeToFix, placeMs: placeToFix ? times[placeToFix] : 0 }
}
exports.FURTHER = {
  microservices: { problem: 'eraldi juurutus', price: 'Ex3 tõrked tekivad teenuste vahel.' },
  orm: { problem: 'objektide kaardistamine', price: 'Peidetud N+1 päringud.' },
  iac: { problem: 'korratav keskkond', price: 'Taristu koodi hooldus.' },
  queue: { problem: 'pikk taustatöö', price: 'Korduvad teated.' },
  tracing: { problem: 'aeglane teenuste ahel', price: 'Mõõtmiste andmemaht.' }
}
exports.needsTool = ({ tool, problem }) => {
  if (!Object.hasOwn(exports.FURTHER, tool)) throw new RangeError('Tundmatu tööriist')
  const item = exports.FURTHER[tool]
  return { advice: problem && item.problem.includes(problem.toLowerCase()) ? 'consider' : 'not yet', ...item }
}
exports.LAST_SENTENCE = 'Heast lahendusest saab aru ka kell kolm öösel.'
