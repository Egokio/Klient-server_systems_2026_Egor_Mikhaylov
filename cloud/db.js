exports.DOES_IT = ['Auth', 'Firestore', 'Storage', 'Hosting', 'Functions']
exports.PAYS = ['lugemised', 'kirjutamised', 'maht', 'liiklus', 'tööaeg']
exports.SDK = ['klient', 'Admin']
exports.ADMIN_RULE = 'Admin SDK kasutab IAM õigusi. Server kontrollib omanikku.'
const dailyReadLimit = 50_000
exports.SPARK = {
  firestore: 'Selle harjutuse kvoot on 50 000 lugemist päevas.',
  functions: 'Harjutuse Spark-plaanil EI OLE Cloud Functionsi.',
  storage: 'Harjutuse Spark-plaanil EI OLE Storage’i; vaja on Blaze-plaani.'
}
exports.ADMIN_TRAP = 'Kliendi saadetud tunnus ei tõenda omandiõigust.'
exports.suitableSdk = ({ where }) => where === 'server' ? 'admin' : 'client'
exports.readsPerDay = ({ listenerCount, docCount, changesPerHourPerDoc }) => {
  const first = listenerCount * docCount
  const changes = first * changesPerHourPerDoc * 24
  return { first, changes, total: first + changes }
}
exports.fitsSpark = reads => reads <= dailyReadLimit
exports.WHERE_IT_WENT = {
  C06: 'Functions', C07: 'SDK', C08: 'kuulaja ja Storage', C09: 'Firestore',
  C10: 'dokumendid MongoDB-s ja Firestore’is', C11: 'Auth', C12: 'reeglid ja testid'
}
exports.makeAdminGuard = getOrder => async (user, id, changes) => {
  if (!user?.uid) return 401
  const order = await getOrder(id)
  if (!order || (order.userId !== user.uid && user.role !== 'admin')) return 404
  if (Object.keys(changes).some(key => key !== 'note')) return 400
  return typeof changes.note === 'string' ? 200 : 400
}
