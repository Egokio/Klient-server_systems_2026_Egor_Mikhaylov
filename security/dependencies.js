const RANGE={exact:'üks versioon',tilde:'parandused',caret:'ühilduvad uuendused'}
const INSTALL={ci:'lukustusfaili järgi',install:'võib muuta lukustusfaili'}
const BUILT_IN=['node:crypto','node:test','node:fs']
const RED_FLAGS=['sarnane nimi','hüljatud','omanik vahetus','paigaldusskript','puuduv lähtekood','palju sõltuvusi']
/** @param {string[]} flags */
function gradePackage(flags){return RED_FLAGS.filter(f=>flags.includes(f))}
/** @param {{metadata:{dependencies:{total:number},vulnerabilities:{total:number,high:number,critical:number}}}} report */
function readAudit(report){
  const {dependencies,vulnerabilities:v}=report.metadata
  const serious=v.high+v.critical
  if(![dependencies.total,v.total,v.high,v.critical].every(Number.isInteger)) throw Error('Vigane aruanne')
  return {packages:dependencies.total,total:v.total,serious,stop:serious>0}
}
const NEVER_LOGGED=['password','authorization','cookie','token','email','name','ip','body']
// Luban ainult vajalikke välju, ka alamobjektides.
/** @param {unknown} input @returns {Record<string,unknown>} */
function scrubForLog(input,depth=0){
  /** @type {Record<string,unknown>} */
  const out={}
  if(!input||typeof input!=='object'||depth>3) return out
  for(const [k,v] of Object.entries(input)){
    if(['id','status','durationMs'].includes(k)&&Number.isSafeInteger(v)) out[k]=v
    if(k==='event'&&['login','logout','order'].includes(v)) out[k]=v
    if(['user','request','result'].includes(k)) out[k]=scrubForLog(v,depth+1)
  }
  return out
}
const AI_REVIEW=new Map([['sql','parameetrid'],['html','tekst'],['access','omanik'],['form','skeem ja CSRF'],['log','ainult vajalik'],['package','päritolu']])
const NOT_IN_PROMPT=['saladused','isikuandmed','päris logist kopeeritud read']
/** @param {string} k */
function reviewPoints(k){return AI_REVIEW.get(k)??'Kontrolli käsitsi'}
module.exports={RANGE,INSTALL,BUILT_IN,RED_FLAGS,gradePackage,readAudit,NEVER_LOGGED,scrubForLog,AI_REVIEW,NOT_IN_PROMPT,reviewPoints}
if(require.main===module){
  const result=readAudit(JSON.parse(require('node:fs').readFileSync(0,'utf8')))
  console.log(result)
  if(result.stop) process.exitCode=1
}
