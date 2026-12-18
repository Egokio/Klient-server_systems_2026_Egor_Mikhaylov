exports.recoveryDrill = ({ backup, testedDaysAgo, correct, separate, restoreMs, targetMs }) => {
  const issues = []
  if (!backup) issues.push('koopia puudub')
  if (testedDaysAgo == null || testedDaysAgo > 90) issues.push('taastamine proovimata')
  if (!correct) issues.push('andmed ei klapi')
  if (separate === false) issues.push('sama asukoht')
  if (restoreMs > targetMs) issues.push('taastamine liiga aeglane')
  return issues
}
exports.PATH = [
  ['DNS ja TLS', 'L04', 60], ['proxy', 'L15', 10], ['marsruut', 'L06', 5],
  ['õigused', 'L11', 10], ['valideerimine', 'L12', 5], ['db', 'L09', 40],
  ['vastus', 'L07', 10], ['renderdus', 'L02', 60]
]
exports.budget = () => exports.PATH.reduce((sum, step) => sum + step[2], 0)
exports.fitsBudget = times => {
  const total = Object.values(times).reduce((sum, ms) => sum + ms, 0)
  const largest = Object.keys(times).sort((a, b) => times[b] - times[a])[0]
  return { total, fits: total <= exports.budget(), largest }
}
exports.FURTHER = {
  Kubernetes: ['palju konteinereid', 'klastri hooldus'],
  GraphQL: ['eri vaadete erinevad väljad', 'päringute piiramine'],
  Redis: ['korduv lugemine', 'aegunud andmed'],
  queue: ['pikk taustatöö', 'korduvad teated'],
  CDN: ['kauge staatika', 'vahemälu puhastamine'],
  tracing: ['aeglane teenuste ahel', 'andmete maht']
}
exports.needsTool = problem => Object.keys(exports.FURTHER).find(key => exports.FURTHER[key][0] === problem)
exports.LAST_SENTENCE = 'Mõõdan päringu teed ja parandan kõige aeglasema osa.'
