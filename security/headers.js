const { cspFor } = require('./xss')

const HEADERS = {
  'Content-Security-Policy': cspFor(),
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin'
}
const REMOVE = ['Server', 'X-Powered-By']

/** @param {{ https?: boolean, csp?: string, hstsSeconds?: number }} options */
function securityHeaders({ https = true, csp = HEADERS['Content-Security-Policy'], hstsSeconds = 31536000 } = {}) {
  const values = { ...HEADERS, 'Content-Security-Policy': csp }
  return https ? { ...values, 'Strict-Transport-Security': 'max-age=' + hstsSeconds + '; includeSubDomains' } : values
}

/** @param {Record<string, string>} headers */
function gradeHeaders(headers) {
  const names = new Set(Object.keys(headers).map(name => name.toLowerCase()))
  const missing = Object.keys(HEADERS).filter(name => !names.has(name.toLowerCase()))
  const tooMuch = REMOVE.filter(name => names.has(name.toLowerCase()))
  return { ok: missing.length === 0 && tooMuch.length === 0, missing, tooMuch }
}

const LIMITS = {
  browsing: { allowed: 300, window: 60000, per_what: 'IP' },
  signIn: { allowed: 5, window: 900000, per_what: 'IP ja kasutajanimi' },
  purchase: { allowed: 10, window: 60000, per_what: 'sessioon' }
}

/** @param {{ window: number, allowed: number, now?: () => number }} options */
function makeRateLimiter({ window, allowed, now = Date.now }) {
  /** @type {Map<string, number[]>} */
  const visits = new Map()
  return {
    /** @param {string} key */
    check(key) {
      const time = now()
      for (const [k, times] of visits) {
        if (times[times.length - 1] <= time - window) visits.delete(k)
      }
      const times = (visits.get(key) || []).filter(t => t > time - window)
      if (times.length >= allowed) {
        return { allowed: false, retryAfter: Math.ceil((times[0] + window - time) / 1000) }
      }
      times.push(time)
      visits.set(key, times)
      return { allowed: true, retryAfter: 0 }
    }
  }
}

/** @param {number} failures */
function lockMs(failures) {
  if (failures < 5) return 0
  return Math.min(3600000, 60000 * 2 ** (failures - 5))
}

const NEVER_IN_GIT = ['.env', 'võtmed', 'andmebaasid', 'logid', 'varukoopiad']

/** @param {Record<string, string | undefined>} env @param {string[]} names */
function requireSecrets(env, names) {
  /** @type {Record<string, string>} */
  const values = {}
  for (const name of names) {
    const value = env[name]
    if (!value?.trim()) throw Error('Puudub ' + name)
    values[name] = value
  }
  return values
}

const PUBLIC_DEFAULTS = ['DB_HOST', 'DB_PORT', 'PORT', 'NODE_ENV']

/** @param {Record<string, string | undefined>} env */
function makeExample(env) {
  return Object.keys(env).filter(name => /^[A-Z_][A-Z0-9_]*$/.test(name)).map(name => {
    const value = PUBLIC_DEFAULTS.includes(name) ? env[name] || '' : ''
    return name + '=' + value.replace(/[\r\n]/g, '')
  }).join('\n')
}

module.exports = {
  HEADERS, REMOVE, securityHeaders, gradeHeaders, LIMITS, makeRateLimiter,
  lockMs, NEVER_IN_GIT, requireSecrets, makeExample
}
