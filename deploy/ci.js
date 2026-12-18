const { createHash } = require('node:crypto')
exports.STEPS = ['paigaldus', 'süntaks', 'testid', 'ehitus', 'eelvaade', 'kontroll']
exports.runPipeline = run => {
  const ran = []
  for (const step of exports.STEPS) {
    ran.push(step)
    if (!run(step)) return { ran, failed: step, skipped: exports.STEPS.slice(ran.length) }
  }
  return { ran, failed: null, skipped: [] }
}
exports.doesDeploy = state => state.branch === 'main' && state.tests === true && state.environment === 'production' && state.approved === true
exports.WORKFLOW_RULES = ['workflow_dispatch:', 'needs: test', 'if: success()', 'environment: preview']
exports.checkWorkflow = yaml => exports.WORKFLOW_RULES.filter(text => !yaml.includes(text))
exports.FLAGS = [
  { name: 'iste', owner: 'müük', end: '2026-03-01', percent: 10 },
  { name: 'kaart', owner: 'veeb', end: '2026-04-01', percent: 20 }
]
exports.flagDecision = (flag, id) => {
  const hash = createHash('sha256').update(flag.name + ':' + id).digest()
  return hash.readUInt32BE() / 4294967296 * 100 < flag.percent
}
exports.staleFlags = date => exports.FLAGS.filter(flag => flag.end <= date)
exports.SECRET_PLACE = ['kood', 'kujutis', 'logi', 'saladuste hoidla']
exports.secretsInDockerfile = text => text.split('\n').flatMap((line, index) =>
  /^\s*(ARG|ENV)\s+.*(SECRET|PASSWORD|TOKEN|KEY)/i.test(line) ? [index + 1] : [])
exports.LIFECYCLE = ['loo', 'piira õigused', 'vaheta', 'tühista']
exports.leakSteps = ['tühista vana', 'loo uus', 'uuenda teenust', 'kontrolli logisid']
