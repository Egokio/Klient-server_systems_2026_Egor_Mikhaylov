exports.DOES_IT = ['Auth', 'Firestore', 'Storage', 'Hosting', 'Functions']
exports.PAYS = ['lugemised', 'kirjutamised', 'maht', 'liiklus', 'tööaeg']
exports.SDK = ['klient', 'Admin']
exports.ADMIN_RULE = 'Admin SDK kasutab IAM õigusi. Server kontrollib omanikku.'
exports.SPARK = 50000
exports.ADMIN_TRAP = 'Kliendi saadetud tunnus ei tõenda omandiõigust.'
exports.suitableSdk = server => server ? 'Admin' : 'klient'
exports.readsPerDay = (docs, views) => Math.max(1, docs) * views
exports.fitsSpark = reads => reads <= exports.SPARK
exports.WHERE_IT_WENT = {
  C06: 'Functions', C07: 'SDK', C08: 'kuulaja ja Storage', C09: 'Firestore',
  C10: 'materjal puudus', C11: 'Auth', C12: 'reeglid ja testid'
}
exports.makeAdminGuard = getOrder => async (user, id, changes) => {
  if (!user?.uid) return 401
  const order = await getOrder(id)
  if (!order || (order.userId !== user.uid && user.role !== 'admin')) return 404
  if (Object.keys(changes).some(key => key !== 'note')) return 400
  return typeof changes.note === 'string' ? 200 : 400
}
