const IN_MEMORY_STATE = {
  session:{symptom:'juhuslik väljalogimine',fix:'redis'},
  cache:{symptom:'Erinevad hinnad eri serverites',fix:'redis'},
  websocket:{symptom:'Teise serveri teade ei jõua kohale',fix:'redis'},
  counter:{symptom:'Loendur näitab ainult osa külastusi',fix:'redis'},
  scheduled_job:{symptom:'Kasutaja saab kaks kirja',fix:'database'},
  uploaded_file:{symptom:'Teine server vastab 404',fix:'object_store'}
}
const STORES = {
  redis:{pros:'kiire ja TTL',cons:'eraldi teenus'},
  database:{pros:'tehingud ja püsivus',cons:'koormus iga päringuga'},
  object_store:{pros:'kõik eksemplarid näevad SAMA faili',cons:'muutes kirjutan terve objekti'}
}
function findProblems(app) {
  const problems = []
  for (const [name,details] of Object.entries(IN_MEMORY_STATE)) {
    const storage = app[name] ?? (name === 'scheduled_job' ? app.cron : undefined)
    if (storage==='in-memory') problems.push({name,...details})
  }
  return problems
}
module.exports = {IN_MEMORY_STATE,STORES,findProblems}
