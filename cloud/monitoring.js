exports.SAMPLING_RULE = 'Hoia vead eraldi ja kontrolli proovivõtu seadeid.'
exports.sampling = rows => ({ naive: rows.length, total: rows.reduce((sum, row) => sum + (row.itemCount ?? 1), 0) })
exports.countingError = (seen, total) => total ? Math.abs(total - seen) / total * 100 : 0
exports.TWO_DIRECTIONS = ['suurem masin', 'rohkem masinaid']
exports.STICKY_COST = ['ebaühtlane koormus', 'seansi kadu', 'keeruline vähendamine', 'seos ühe masinaga']
exports.reviewScaleRule = (rule, env) => {
  const errors = []
  if (!rule.cooldown) errors.push('jahtumine puudub')
  if (rule.min < 2) errors.push('üks masin võib seiskuda')
  if (!rule.max) errors.push('kulupiir puudub')
  if (!rule.max || rule.max * env.pool > env.limit) errors.push('ühenduste piir')
  if (rule.max && rule.max < rule.min) errors.push('vale vahemik')
  return errors
}
exports.maxMonthCost = (max, hourly, hours = 730) => max * hourly * hours
exports.instancesNeeded = (rps, capacity) => Math.max(2, Math.ceil(rps / capacity) + 1)
exports.doesScale = state => ['session', 'files', 'queue'].filter(key => state[key] === 'local')
exports.BUDGET = 'Hoiatus ei peata teenust.'
exports.spendPerMonth = (compute, gb, price) => compute + Math.max(0, gb - 100) * price
exports.TERMINATION_RULE = 'Kontrolli rühma sisu ja lõpeta katse pärast kulude kontrolli.'
