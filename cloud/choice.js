const { SPARK, readsPerDay } = require('./db')
exports.COST = 'Arvesta ka kirjutamist, salvestust ja võrguliiklust.'
exports.readCost = (docs, views, price, days = 30) => {
  const paid = Math.max(0, readsPerDay(docs, views) - SPARK)
  return paid * days / 100000 * price
}
exports.cheaperChoice = (a, b) => a === b ? 'võrdsed' : a < b ? 'A' : 'B'
exports.BUDGET = 'Hoiatus ei peata kulusid.'
exports.needsBudget = plan => plan === 'Blaze'
exports.FITS = ['väike meeskond', 'reaalajas kuva']
exports.BAD_FOR = ['keerulised seosed', 'mahukad aruanded']
exports.LOCK = ['reeglid', 'kuulajad', 'funktsioonid']
exports.lockLevel = used => exports.LOCK.filter(item => used.includes(item)).length
exports.COMPARISON = 'Firestore hoiab dokumente, Supabase kasutab PostgreSQL tabeleid.'
exports.suitableBaaS = joins => joins ? 'Supabase' : 'Firebase'
exports.EXIT_PATH = ['eralda SDK', 'ekspordi andmed', 'teisenda seosed', 'kontrolli õigusi ja koguseid', 'vaheta andmekiht']
