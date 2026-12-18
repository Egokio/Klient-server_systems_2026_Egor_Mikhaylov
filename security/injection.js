const FAMILY=new Map([
  ['sql','Kasuta seotud väärtusi'],['sort','Vali veerg lubatud loendist'],
  ['html','Kasuta textContent'],['url','Kontrolli protokolli ja aadressi'],
  ['shell','Kasuta teegi funktsiooni'],['file','Genereeri ise failinimi']
])
/** @param {string} source */
function isTrusted(source){return source==='constant'}
/** @param {string} key */
function fix(key){return FAMILY.get(key)??'Ära töötle'}
const columns=new Map([['name','name'],['price','price'],['start','starts_at']])
/** @param {string} field */
function fromWhitelist(field){
  const col=columns.get(field)
  if(!col) throw Error('Tundmatu veerg')
  return col
}
/** @param {string} name */
function eventQuery(name,sort='start'){
  return {sql:'SELECT id,name FROM event WHERE name=? ORDER BY '+fromWhitelist(sort),params:[name]}
}
// Ainult ülevaatuse abivahend. Käske ei käivitata.
const SHELL_METACHARS=/[^a-zA-Z0-9_ .-]/
/** @param {string} cmd */
function needsShell(cmd){return SHELL_METACHARS.test(cmd)}
module.exports={FAMILY,fix,isTrusted,fromWhitelist,eventQuery,SHELL_METACHARS,needsShell}
