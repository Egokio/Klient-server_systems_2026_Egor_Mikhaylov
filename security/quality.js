const LAYERS=['ühik','integratsioon','brauser']
const COVERAGE_TRAP='Läbitud rida ei tõesta tulemust'
const CASES=['tavaline','piiril','üle piiri','vale tüüp']
/** @param {number} limit */
function casesFor(limit){return [1,limit,limit+1,String(limit)]}
/** @param {boolean} before @param {boolean} after */
function proof(before,after){
  if(!before) return 'test oli juba katki'
  return after?'ei näinud muutust':'nägi muutust'
}
const TOOLS={linter:'leiab koodis probleeme',formatter:'ühtlustab vormi',tsc:'kontrollib tüüpe'}
/** @param {{field:string,required:string[]}} input */
function isNeeded({field,required}){return required.includes(field)}
const DEADLINES={order:{years:7},session:{days:90},web:{days:30},incident:{years:1}}
/** @param {keyof typeof DEADLINES} kind @param {number} start */
function expired(kind,start,now=Date.now()){
  const rule=DEADLINES[kind],end=new Date(start)
  if('days' in rule) end.setUTCDate(end.getUTCDate()+rule.days)
  else end.setUTCFullYear(end.getUTCFullYear()+rule.years)
  return now>=end.getTime()
}
/**
 * Compare the same ordinary test against the original and a changed function.
 * @param {{original: (input:number)=>number, changed: (input:number)=>number, check:(run:(input:number)=>number)=>boolean}} input
 */
function injectAndCheck({original,changed,check}){
  /** @param {(input:number)=>number} run */
  function passes(run){
    try { return check(run)===true } catch { return false }
  }
  if(!passes(original)) return proof(false,false)
  return proof(true,passes(changed))
}
module.exports={LAYERS,COVERAGE_TRAP,CASES,casesFor,proof,injectAndCheck,TOOLS,isNeeded,DEADLINES,expired}
