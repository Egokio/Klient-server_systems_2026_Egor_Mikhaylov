exports.PROXY_RULES = ['return 301 https://', 'proxy_set_header Host', 'proxy_set_header X-Forwarded-For', 'proxy_set_header X-Forwarded-Proto']
exports.auditProxy = text => exports.PROXY_RULES.filter(line => !text.includes(line))
exports.PROXY_TRAP = 'Usalda ainult teadaolevat vahendajat, mis määrab päised ise.'
exports.visibleIp = ({ peer, forwarded, trust }) => trust && peer === '127.0.0.1' && forwarded ? forwarded : peer
exports.CERTIFICATE = { exampleDays: 90, renewBefore: 30 }
exports.certificateState = days => days <= 0 ? 'EXPIRED' : days <= 30 ? 'renew' : 'ok'
exports.CHECKLIST = { tests: 'C12', access: 'C11', config: 'C15', backup: 'C14', migrations: 'C09', https: 'C15', monitoring: 'C14' }
exports.check = state => {
  const missing = Object.keys(exports.CHECKLIST).filter(key => state[key] !== true)
  return { allowed: missing.length === 0, missing }
}
exports.THREE_SERVERS = { TLS: 'nginx', rules: 'Express', integrity: 'andmebaas' }
exports.whoOwns = task => exports.THREE_SERVERS[task]
exports.LAST_QUESTION = 'Kes saab veateate ja kes taastab teenuse?'
