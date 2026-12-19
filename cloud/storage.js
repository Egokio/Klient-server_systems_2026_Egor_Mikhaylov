const { ref, uploadBytes } = require('firebase/storage')
exports.STORAGE_RULES = 'Kinnitatud korraldaja, oma üritus, PNG või JPEG kuni 2 MiB.'
exports.TWO_STEPS = ['Reegel enne salvestust', 'Sisu kontroll eraldi enne avaldamist']
exports.CONTENT_TYPE_WARNING = 'Klient annab tüübi. Server peab ka faili dekodeerima.'
exports.LINK_KIND = ['downloadURL', 'signedURL']
exports.pickLinkKind = privateFile => privateFile ? 'signedURL' : 'downloadURL'
exports.PATHS = 'events/{eventId}/{uuid}.{laiend}'
exports.fromExtension = name => {
  const ext = name.split('.').pop().toLowerCase()
  if (ext === 'png') return 'image/png'
  if (['jpg', 'jpeg'].includes(ext)) return 'image/jpeg'
  throw Error('Tundmatu pilt')
}
exports.safePath = (id, name) => {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw Error('Vigane tunnus')
  const ext = exports.fromExtension(name) === 'image/png' ? 'png' : 'jpg'
  return 'events/' + id + '/' + crypto.randomUUID() + '.' + ext
}
exports.uploadEventImage = (storage, id, name, bytes) => {
  const path = exports.safePath(id, name)
  return uploadBytes(ref(storage, path), bytes, {
    contentType: exports.fromExtension(name), customMetadata: { originalName: name }
  })
}
exports.HOSTING = 'cloud/site, SPA suunamine index.html lehele'
exports.DEPLOY = 'Pärast eelvaadet avalda ainult Hosting. Vajadusel taasta eelmine versioon.'

exports.SPA_REWRITE = { source: '**', destination: '/index.html' }
exports.cacheHeader = fileName => {
  const parts = fileName.toLowerCase().split('.')
  const extension = parts.pop()
  const version = parts.pop()
  if (extension === 'html') return 'no-cache'
  const asset = ['js', 'css', 'png', 'jpg', 'webp', 'woff2'].includes(extension)
  if (asset && /^[0-9a-f]{8,}$/.test(version ?? '')) {
    return 'public, max-age=31536000, immutable'
  }
  return 'public, max-age=3600'
}
