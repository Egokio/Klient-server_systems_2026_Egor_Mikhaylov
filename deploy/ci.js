const { createHash } = require('node:crypto')
exports.STEPS = ['npm ci', 'lint', 'tests (node --test)', 'build', 'audit', 'deploy']
exports.runPipeline = (steps, results) => {
  const ran = []
  for (const step of steps) {
    ran.push(step)
    if (!results[step]) return { succeeded: false, ran, failed: step, skipped: steps.length - ran.length }
  }
  return { succeeded: true, ran, failed: null, skipped: 0 }
}
exports.doesDeploy = ({ branch, testsGreen, env, approved }) => {
  if (branch !== 'main') return { deploys: false, reason: 'vale haru' }
  if (!testsGreen) return { deploys: false, reason: 'testid ei ole rohelised' }
  if (env === 'production' && !approved) return { deploys: false, reason: 'kinnitus puudub' }
  const deploys = ['production', 'staging'].includes(env)
  return { deploys, reason: deploys ? 'tingimused täidetud' : 'keskkond puudub' }
}
exports.WORKFLOW_RULES = { needs: 'Juurutus ootab ehitust.', if: 'Ainult main.',
  environment: 'Keskkond hoiab eraldi kinnitajad ja saladused.', secrets: 'Kasuta saladuste hoidlat.' }
exports.checkWorkflow = yaml => {
  // Piiratud tekstikontroll üksnes kursuse töövoo kuju jaoks.
  const deploy = yaml.match(/^  deploy:\s*\r?\n((?:^ {4,}[^\n]*\n?)+)/m)?.[1] ?? ''
  const errors = []
  if (!/^\s+needs:\s*build\s*$/m.test(deploy)) errors.push(exports.WORKFLOW_RULES.needs)
  if (!/^\s+if:\s*.*refs\/heads\/main/m.test(deploy)) errors.push(exports.WORKFLOW_RULES.if)
  if (!/^\s+environment:\s*production\s*$/m.test(deploy)) errors.push(exports.WORKFLOW_RULES.environment)
  if (!/\bsecrets\.[A-Z0-9_]+/.test(deploy)) errors.push(exports.WORKFLOW_RULES.secrets)
  return { ok: !errors.length, errors }
}
exports.FLAGS = {
  new_checkout: { owner: 'müük', end: '2026-09-01', percent: 10 },
  dark_theme: { owner: 'veeb', end: '2026-12-01', percent: 100 },
  new_search: { owner: 'otsing', end: '2026-10-01', percent: 0 }
}
exports.flagDecision = ({ flag, userId }) => {
  const rule = exports.FLAGS[flag]
  if (!Object.hasOwn(exports.FLAGS, flag)) throw new RangeError('Tundmatu lipp')
  const hash = createHash('sha256').update(flag + ':' + userId).digest()
  return hash.readUInt32BE() / 4294967296 * 100 < rule.percent
}
exports.staleFlags = (flags, date) => Object.entries(flags)
  .filter(([, flag]) => Date.parse(flag.end) < date.getTime()).map(([name, flag]) => name + ': omanik ' + flag.owner)
exports.SECRET_PLACE = {
  inRepo: { estimate: 'VALE: ajalugu jääb kättesaadavaks.' },
  inImage: { estimate: 'VALE: pilt on jagatav.' },
  asBuildArg: { estimate: 'VALE: ehitus võib väärtuse alles jätta.' },
  runtime: { estimate: 'Kasuta saladuste hoidlat ning anna väärtus käivitusel.' }
}
exports.secretsInDockerfile = text => text.split(/\r?\n/).flatMap((line, index) =>
  /^\s*(ARG|ENV)\s+.*(SECRET|PASSWORD|TOKEN|KEY)/i.test(line) ? [{ row: index + 1 }] : [])
exports.LIFECYCLE = ['loo', 'hoia', 'piira õigused', 'vaheta', 'tühista']
exports.leakSteps = ({ whereLeaked }) => [
  'vaheta saladus', 'tühista vana', 'uuenda teenust', 'kontrolli logisid',
  ...(whereLeaked === 'repo' ? ['Faili kustutamine EI aita, sest ajalugu jääb.'] : [])
]
