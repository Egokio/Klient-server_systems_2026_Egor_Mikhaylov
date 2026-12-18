exports.COMPRESSIBLE = ['application/json', 'application/javascript', 'image/svg+xml']
exports.shouldCompress = (type, size, encoded = false) => {
  const mime = type.split(';')[0]
  return !encoded && size >= 1024 && (mime.startsWith('text/') || exports.COMPRESSIBLE.includes(mime))
}
exports.INVALIDATE = 'Uue sisuga muutub faili räsi. Vajadusel puhasta CDN.'
exports.pickStrategy = ({ html, hashed, personal }) => {
  if (personal) return 'private, no-store'
  if (html || !hashed) return 'no-cache'
  return 'public, max-age=31536000, immutable'
}
exports.requestsToServer = (requests, hitRate) => requests - Math.round(requests * hitRate)
exports.CDN_TRAP = 'Vigast vastust ei tohi pikalt vahemälus hoida.'
