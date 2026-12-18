exports.CLAIM_LIMITS = '1000 baiti, ainult õigused, muutus jõuab uude märki'
exports.ANON_PATH = 'Anonüümsel kasutajal on uid. Konto sidumisel jääb uid alles.'
exports.PROVIDERS = ['password', 'google.com', 'github.com', 'phone', 'anonymous']
exports.makeAuth = auth => async (req, res, next) => {
  req.user = null
  req.authError = null
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    try {
      req.user = await auth.verifyIdToken(header.slice(7), true)
    } catch {
      req.user = null
      req.authError = 'Märki ei saanud kinnitada'
    }
  }
  next()
}
exports.setRole = async (auth, uid, role) => {
  const user = await auth.getUser(uid)
  await auth.setCustomUserClaims(uid, { ...user.customClaims, role })
}
exports.isStrongEnough = user => !!user?.uid && user.firebase?.sign_in_provider !== 'anonymous' && user.email_verified === true
exports.requireAccess = (user, role) => {
  if (!user?.uid) return 401
  if (!exports.isStrongEnough(user) || (role && user.role !== role)) return 403
  return 200
}
