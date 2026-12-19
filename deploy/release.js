exports.PROXY_RULES = {
  redirect: [/\breturn\s+30[18]\s+https:\/\//i, 'HTTP ei suuna krüpteeritud HTTPS-ile.'],
  host: [/\bproxy_set_header\s+Host\s+\$host\s*;/i, 'Rakendus ei tea algset hosti.'],
  forwardedFor: [/\bproxy_set_header\s+X-Forwarded-For\s+\$(?:remote_addr|proxy_add_x_forwarded_for)\s*;/i,
    'Kliendi IP kaob ja sageduspiirang ei erista kliente.'],
  forwardedProto: [/\bproxy_set_header\s+X-Forwarded-Proto\s+\$scheme\s*;/i, 'Rakendus ei tunne HTTPS-i ja Secure küpsist.']
}
exports.auditProxy = text => {
  const config = text.replace(/#.*$/gm, '')
  const missing = Object.entries(exports.PROXY_RULES).filter(([, [pattern]]) => !pattern.test(config)).map(([key]) => key)
  return { ok: !missing.length, missing, breaks: missing.map(key => exports.PROXY_RULES[key][1]) }
}
exports.PROXY_TRAP = 'Tundmatu proxy korral ei tohi päist usaldada. Muidu eksivad logi ja sageduspiirang.'
exports.visibleIp = ({ proxyIp, forwardedFor, trustProxy }) => {
  if (!trustProxy || !forwardedFor) return proxyIp
  const closest = forwardedFor.split(',').at(-1).trim()
  return require('node:net').isIP(closest) ? closest : proxyIp
}
exports.CERTIFICATE = { validity: 90, renewBefore: 30, trial: 'Kontrolli uuendust dry-run katsega.' }
exports.certificateState = days => days <= 0 ? { state: 'EXPIRED', action: 'Sait ei avane.' } :
  days <= 30 ? { state: 'renew', action: 'Uuenda sertifikaat.' } : { state: 'ok', action: 'Jälgi järgmist tähtaega.' }
exports.CHECKLIST = [
  { id: 'tests', lecture: 'C12', ask: 'Kas testid läbivad?' },
  { id: 'access', lecture: 'C11', ask: 'Kas õigused on kontrollitud?' },
  { id: 'config', lecture: 'C15', ask: 'Kas konfiguratsioon on väljas koodist?' },
  { id: 'backup', lecture: 'C14', ask: 'Kas koopia on TAASTATUD?' },
  { id: 'migrations', lecture: 'C09', ask: 'Kas migratsioon on läbi proovitud?' },
  { id: 'https', lecture: 'C15', ask: 'Kas HTTPS töötab?' },
  { id: 'monitoring', lecture: 'C14', ask: 'Kas teavitused jõuavad vastutajani?' }
]
exports.check = state => {
  const missing = exports.CHECKLIST.filter(row => state[row.id] !== true).map(row => row.id)
  return { release: !missing.length, missing }
}
exports.THREE_SERVERS = {
  webServer: ['security headers', 'HTTP -> HTTPS redirect'],
  appServer: ['routes and business rules'],
  dbServer: ['foreign keys and uniqueness']
}
exports.whoOwns = task => {
  const owner = Object.keys(exports.THREE_SERVERS).find(key => exports.THREE_SERVERS[key].includes(task))
  if (!owner) throw new RangeError('Tundmatu ülesanne')
  return owner
}
exports.LAST_QUESTION = 'Kes saab teada, kui rakendus täna öösel kukub?'
