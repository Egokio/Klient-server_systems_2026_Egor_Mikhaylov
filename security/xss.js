const KINDS=['peegeldatud','salvestatud','DOM']
const RULE='Põgenda väljundis'
const ALLOWED_SCHEMES=['https:']
/** @param {string} v */
function isSafeUrl(v){
  try{
    const u=new URL(v)
    return ALLOWED_SCHEMES.includes(u.protocol)&&!u.username&&!u.password
  }catch{return false}
}
/** @param {string} v */
function escapeHtml(v){
  return v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#39;')
}
/** @param {string} context @param {string} v */
function escapeFor(context,v){
  if(context==='text'||context==='attribute') return escapeHtml(v)
  if(context==='url' && isSafeUrl(v)) return escapeHtml(new URL(v).href)
  throw Error('Selles kohas ei kasuta kasutaja teksti')
}
const PAGE={script:false,style:false,img:false,connect:false}
function cspFor(page=PAGE){
  const rules=["default-src 'none'","base-uri 'none'","frame-ancestors 'none'","form-action 'self'"]
  for(const [kind,enabled] of Object.entries(page)){
    if(Object.hasOwn(PAGE,kind)&&enabled) rules.push(kind+"-src 'self'")
  }
  return rules.join('; ')
}
/** @param {string} row */
function gradeCsp(row){
  return row.split(';').map(s=>s.trim()).includes("default-src 'none'") && !/unsafe-inline|unsafe-eval|[*]/i.test(row)
}
module.exports={KINDS,RULE,ALLOWED_SCHEMES,isSafeUrl,escapeHtml,escapeFor,PAGE,cspFor,gradeCsp}
