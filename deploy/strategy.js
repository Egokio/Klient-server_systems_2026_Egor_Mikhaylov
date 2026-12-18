exports.WAYS = ['käsitsi', 'Git', 'konteiner']
exports.INTERIM_TRAP = 'Poolik üleslaadimine võib segada kaks versiooni.'
exports.release = ({ users, strategy, fraction }) => {
  const share = { all: 1, blueGreen: 0.1, canary: 0.05 }[strategy]
  if (share === undefined) throw Error('Tundmatu viis')
  return Math.ceil(users * (fraction ?? share))
}
exports.BLUE_GREEN_COST = 'Kahe keskkonna samaaegne töö lisab kulu.'
exports.GIT_STEPS = ['paljas hoidla', 'push', 'checkout eraldi töökausta', 'tervisekontroll']
exports.GIT_LIMIT = 'Serveris ehitades sõltub tulemus serveri keskkonnast.'
exports.BRANCH_STEPS = ['haru', 'CI', 'ühendamine', 'juurutamine']
exports.TAG_PROMISE = 'Avaldatud silti ei liiguta. Kontrollin ka kommiti räsi.'
exports.isDeployable = state => ['build', 'tests', 'config', 'backup'].filter(key => !state[key])
exports.DOWNTIME_EFFECT = 'Magav teenus käivitub aeglaselt. Vali vajadusel püsiv plaan.'
