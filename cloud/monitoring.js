exports.SAMPLING_RULE = 'Proovi õnnestumisi, aga vead ja hoiatused hoia täies mahus.'
exports.sampling = ({ eventCount, percent }) => {
  const still = Math.round(eventCount * percent / 100)
  return { still, naiveList: still, scaledList: percent ? Math.round(still * 100 / percent) : 0 }
}
exports.countingError = input => input.eventCount ?
  Math.abs(input.eventCount - exports.sampling(input).naiveList) / input.eventCount * 100 : 0
exports.TWO_DIRECTIONS = {
  vertical: { helps: 'Võimsam masin aitab, kui üks päring vajab rohkem ressursse.' },
  horizontal: { limit: 'Rakendus peab olema OLEKUTA.' }
}
exports.STICKY_COST = ['Ebaühtlane koormus', 'Taaskäivitus logib välja KÕIK selle masina kasutajad',
  'Keerulisem automaatskaleerimine', 'Sõltuvus ühest masinast']
exports.reviewScaleRule = (rule, env) => {
  const problems = []
  if (rule.outCooldownMin < env.startMin) problems.push('Käivitus ei lõpe enne seiret: käivitus võtab aega')
  if (rule.inCooldownMin <= rule.outCooldownMin) problems.push('sisse-skaleerimine peab olema aeglasem')
  if (rule.min < 2) problems.push('Masina rikke korral tekib seisak')
  if (!rule.max) problems.push('Maksimumita kasvab arve')
  else if (rule.max * env.poolSize > env.dbConnections) problems.push('ühendused ületavad baasi piiri')
  if (rule.max && rule.max < rule.min) problems.push('Maksimum on miinimumist väiksem')
  return { ok: !problems.length, problems }
}
exports.maxMonthCost = ({ max, eurPerInstanceDay }) => max * eurPerInstanceDay * 30
exports.instancesNeeded = ({ requestsPerSecond, perInstance }) => Math.max(2, Math.ceil(requestsPerSecond / perInstance) + 1)
exports.ONE_IS_NEVER_ENOUGH = ['rikked', 'uuendamine', 'hooldus']
exports.doesScale = ({ sessionsInMemory, filesOnDisk, jobsInMemory }) => {
  const obstacles = []
  if (sessionsInMemory) obstacles.push('Seansid on ühe eksemplari mälus')
  if (filesOnDisk) obstacles.push('Failid on kohaliku masina kettal')
  if (jobsInMemory) obstacles.push('Tööd on kohaliku masina mälus')
  return { scales: !obstacles.length, obstacles }
}
exports.BUDGET = { does_not: 'Hoiatus ei peata teenust.', real_limit: 'Lisa teenuse peatamine eraldi.',
  forStudent: 'Teenus peatub krediidi lõppedes.' }
exports.spendPerMonth = ({ appServiceEurPerDay, dbEurPerDay, storageGb, outputGb }) => {
  const retention = Math.round(storageGb * 0.018 * 100) / 100
  const output = Math.round(Math.max(0, outputGb - 100) * 0.081 * 100) / 100
  return { retention, output, total: Math.round(((appServiceEurPerDay + dbEurPerDay) * 30 + retention + output) * 100) / 100 }
}
exports.TERMINATION_RULE = 'Katse lõpeb kulude kontrolli ja ressursirühma kustutamisega.'
