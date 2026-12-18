exports.NAIVE = 'Üks aste, kogu lähtekood ja npm install'
exports.NAIVE_FLAWS = ['suur alus', 'liiga palju faile', 'paigaldus kordub', 'sõltuvused võivad muutuda']
exports.MULTISTAGE = 'Teine aste saab valmis koodi ja käituseks vajalikud moodulid.'
exports.layerOrder = steps => {
  const lock = steps.findIndex(line => line.startsWith('COPY package'))
  const install = steps.findIndex(line => line.startsWith('RUN npm ci'))
  const code = steps.findIndex(line => line.startsWith('COPY server') || line.startsWith('COPY . '))
  return lock >= 0 && lock < install && install < code
}
exports.buildTime = ({ install, build, cached }) => build + (cached ? 0 : install)
exports.DOCKERIGNORE = ['server.js', 'package.json', 'package-lock.json', 'Dockerfile', '.dockerignore']
exports.contextSize = files => {
  let all = 0, kept = 0
  for (const file of files) {
    all += file.size
    if (exports.DOCKERIGNORE.includes(file.name)) kept += file.size
  }
  return { all, kept, excluded: all - kept }
}
exports.CI_VS_INSTALL = 'npm ci nõuab sobivat lukufaili ja jätab selle muutmata.'
exports.isRepeatable = ({ lock, ci, pinned }) => lock && ci && pinned
