exports.COMPRESSIBLE = ['application/json', 'application/javascript', 'image/svg+xml']
exports.shouldCompress = (type, size, encoded = false) => {
  const mime = type.toLowerCase().split(';')[0].trim()
  if (encoded || /^(image|audio|video)\//.test(mime) && mime !== 'image/svg+xml' ||
      ['application/zip', 'application/gzip'].includes(mime)) {
    return { compress: false, reason: 'juba pakitud vorming' }
  }
  if (size < 1024) return { compress: false, reason: 'liiga väike' }
  const compress = mime.startsWith('text/') || exports.COMPRESSIBLE.includes(mime)
  return { compress, reason: compress ? 'tekstiline vastus' : 'vorming pole pakitav' }
}
exports.INVALIDATE = {
  hash_in_name: { takesEffect: 'KOHE' },
  purge: { takesEffect: 'minutites' }
}
exports.pickStrategy = ({ assetKind, personal }) => {
  if (personal) return 'private, no-store'
  return ['js', 'css', 'image', 'font'].includes(assetKind) ? 'hash in name' : 'short lifetime + validation'
}
exports.requestsToServer = ({ requests, hitRate }) => {
  const savedRequests = Math.round(requests * hitRate)
  return { toServer: requests - savedRequests, savedRequests }
}
exports.CDN_TRAP = 'CDN võib salvestada ka katkise vastuse.'
