const { randomBytes } = require('node:crypto')
const { getDomain } = require('tldts')

const LIFETIME = { absolute: 12 * 60 * 60 * 1000, idle: 30 * 60 * 1000 }
const COOKIE_NAME = '__Host-session'
const SAMESITE = {
  Strict: 'Ainult sama saidi päringutes',
  Lax: 'Sama sait ja osa tavalisest navigeerimisest',
  None: 'Lubab ka teise saidi päringud ja nõuab Secure atribuuti'
}

function makeId() {
  return randomBytes(32).toString('base64url')
}

function isValid(session, { now = Date.now(), lastSeen = session?.last } = {}) {
  if (!session) return { valid: false, reason: 'missing' }
  if (now >= session.expires) return { valid: false, reason: 'absolute' }
  if (now - lastSeen >= LIFETIME.idle) return { valid: false, reason: 'idle' }
  return { valid: true }
}

function sessionLifetime(lifetimeMs) {
  if (!Number.isSafeInteger(lifetimeMs) || lifetimeMs <= 0) {
    throw new RangeError('Sessiooni kestus peab olema positiivne täisarv.')
  }
  return Math.min(lifetimeMs, LIFETIME.absolute)
}

function makeMemoryStore({ now = Date.now } = {}) {
  const data = new Map()
  function make(userId, { lifetimeMs = LIFETIME.absolute } = {}) {
    const id = makeId()
    const time = now()
    data.set(id, { userId, created: time, last: time, expires: time + sessionLifetime(lifetimeMs) })
    return id
  }
  function read(id) {
    const session = data.get(id)
    const time = now()
    if (!isValid(session, { now: time }).valid) {
      data.delete(id)
      return null
    }
    session.last = time
    return { ...session }
  }
  function deleteUser(userId, except) {
    let count = 0
    for (const [id, session] of data) {
      if (session.userId === userId && id !== except) {
        data.delete(id)
        count++
      }
    }
    return count
  }
  return { make, read, remove: id => data.delete(id), deleteUser, size: () => data.size }
}

function bindSignIn(store, oldId, userId, options) {
  store.remove(oldId)
  return store.make(userId, options)
}

function cookieOptions({ lifetimeMs = LIFETIME.absolute } = {}) {
  return {
    name: COOKIE_NAME, path: '/', httpOnly: true, secure: true,
    sameSite: 'Lax', maxAge: Math.floor(sessionLifetime(lifetimeMs) / 1000)
  }
}

function cookieLine(id, options = cookieOptions()) {
  const age = id ? options.maxAge : 0
  return COOKIE_NAME + '=' + encodeURIComponent(id) + '; Path=/; Max-Age=' + age
    + '; SameSite=Lax; HttpOnly; Secure'
}

function clearLine() { return cookieLine('') }

function site(url) {
  const address = new URL(url)
  const domain = getDomain(address.hostname, { allowPrivateDomains: true }) || address.hostname
  return address.protocol + '//' + domain
}

function sameSiteFor(a, b) { return site(a) === site(b) }

module.exports = {
  makeId, LIFETIME, COOKIE_NAME, SAMESITE, isValid, makeMemoryStore,
  bindSignIn, cookieOptions, cookieLine, clearLine, sameSiteFor
}
