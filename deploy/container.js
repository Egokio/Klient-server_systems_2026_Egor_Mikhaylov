exports.NAIVE = [
  'FROM node:22', 'WORKDIR /app', 'COPY . .', 'RUN npm install',
  'EXPOSE 3000', 'CMD ["node", "server.js"]'
].join('\n')
exports.NAIVE_FLAWS = ['suur alus', 'liiga palju faile', 'paigaldus kordub', 'sõltuvused võivad muutuda']
exports.MULTISTAGE = [
  'FROM node:22-alpine AS build', 'WORKDIR /app', 'COPY package.json package-lock.json ./',
  'RUN npm ci', 'COPY server.js ./', 'RUN npm run build', 'FROM node:22-alpine',
  'WORKDIR /app', 'COPY --from=build /app/dist/server.cjs ./server.cjs', 'USER node',
  'EXPOSE 3000', 'CMD ["node", "server.cjs"]'
].join('\n')
exports.layerOrder = steps => {
  const lock = steps.findIndex(line => /^COPY\s+package/.test(line.trim()))
  const install = steps.findIndex(line => /^RUN\s+npm ci\b/.test(line.trim()))
  const source = steps.findIndex(line => /^COPY\s+(server|\.\s)/.test(line.trim()))
  const ok = lock >= 0 && lock < install && install < source
  return { ok, reason: ok ? null : 'Lähtekoodi varajane kopeerimine tühistab vahemälu.' }
}
exports.buildTime = ({ installS, copyS, codeChange, orderOk }) => ({
  seconds: codeChange ? copyS + (orderOk ? 0 : installS) : 0
})
exports.DOCKERIGNORE = ['node_modules', '.git', '*.log', '.env', '.env.*']
exports.contextSize = (files, ignores = exports.DOCKERIGNORE) => {
  let bytes = 0, excluded = 0, savedBytes = 0
  for (const file of files) {
    const ignored = ignores.some(pattern => pattern.startsWith('*.') ? file.path.endsWith(pattern.slice(1)) :
      pattern.endsWith('.*') ? file.path.startsWith(pattern.slice(0, -1)) :
      file.path === pattern || file.path.startsWith(pattern + '/'))
    if (ignored) { excluded++; savedBytes += file.bytes }
    else bytes += file.bytes
  }
  return { bytes, excluded, savedBytes, fileCount: files.length - excluded }
}
exports.CI_VS_INSTALL = { 'npm ci': { repeatable: true }, 'npm install': { repeatable: false } }
exports.isRepeatable = ({ lockFileExists, cmd }) => {
  const repeatable = lockFileExists && cmd === 'npm ci'
  return { repeatable, reason: repeatable ? 'Täpsed versioonid tulevad lukustusfailist.' : 'Ilma lukuta sõltub tulemus juhusest.' }
}
