const IN_MEMORY_STATE = {
  session:{symptom:'Kasutaja logitakse välja',fix:'redis'},
  cache:{symptom:'Erinevad hinnad eri serverites',fix:'redis'},
  websocket:{symptom:'Teise serveri teade ei jõua kohale',fix:'redis'},
  counter:{symptom:'Loendur näitab ainult osa külastusi',fix:'redis'},
  cron:{symptom:'Kiri läheb kaks korda',fix:'database'},
  uploaded_file:{symptom:'Teine server vastab 404',fix:'object_store'}
}
const STORES = {
  redis:{pros:'kiire ja TTL',cons:'eraldi teenus'},
  database:{pros:'tehingud ja püsivus',cons:'palju päringuid'},
  object_store:{pros:'jagatud failid',cons:'muutes kirjutan terve objekti'}
}
function findProblems(app) {
  const problems = []
  for (const [name,details] of Object.entries(IN_MEMORY_STATE)) {
    if (app[name]==='in-memory') problems.push({name,...details})
  }
  return problems
}
module.exports = {IN_MEMORY_STATE,STORES,findProblems}
