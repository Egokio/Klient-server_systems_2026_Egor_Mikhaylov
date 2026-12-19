exports.WAYS = {
  byHand: { repeatable: false, back: 'Kopeeri eelmine versioon.' },
  git: { repeatable: true, back: 'Vali eelmine kommit.' },
  container: { repeatable: true, back: 'Vali eelmine SILT ja kontrolli räsi.' }
}
exports.INTERIM_TRAP = 'Poolik üleslaadimine annab segu vanast ja uuest versioonist.'
exports.release = ({ userCount, strategy, detectedAt = 0, totalTime = 1, canaryPercent = 5 }) => {
  let share
  if (strategy === 'big bang') share = 100
  else if (strategy === 'blue-green') share = Math.min(100, 100 * detectedAt / totalTime)
  else if (strategy === 'canary') share = canaryPercent
  else throw new RangeError('Tundmatu viis')
  return { touched: Math.ceil(userCount * share / 100), share }
}
exports.BLUE_GREEN_COST = 'Kaks keskkonda võivad anda kahekordset arvet.'
exports.GIT_STEPS = ['paljas hoidla', 'lisa remote', 'push', 'checkout eraldi töökausta', 'tervisekontroll']
exports.GIT_LIMIT = 'Kui ehitus toimub SERVERIS, sõltub tulemus serveri keskkonnast.'
exports.BRANCH_STEPS = ['haru', 'push', 'CI', 'ühendamine', 'juurutamine']
exports.TAG_PROMISE = 'Avaldatud silt on MUUTUMATU; kontrolli ka kommiti räsi.'
exports.isDeployable = ({ committed, remoteBranchExists, lockFile, testsGreen }) => {
  const obstacles = []
  if (!committed) obstacles.push('muudatused on kommitimata')
  if (!remoteBranchExists) obstacles.push('kaugharu puudub')
  if (!lockFile) obstacles.push('package-lock.json puudub')
  if (!testsGreen) obstacles.push('testid ei ole rohelised')
  return { deployable: !obstacles.length, obstacles }
}
exports.DOWNTIME_EFFECT = { free: 'Tasuta aste magab pärast vaikust.', what_not: 'Pidev pingimine on kvoodi raiskamine.' }
