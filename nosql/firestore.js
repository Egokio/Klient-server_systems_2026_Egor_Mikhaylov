const {initializeApp,deleteApp} = require('firebase-admin/app')
const {getFirestore} = require('firebase-admin/firestore')
function localStore() {
  process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:18081'
  const app = initializeApp({projectId:'demo-piletikassa-c10'},crypto.randomUUID())
  const db = getFirestore(app)
  return {db,close:async()=>{await db.terminate(); await deleteApp(app)}}
}
const DOC_LIMIT = 1024*1024
const PATHS = ['events/{id}','events/{id}/seats/{seatId}']
const INDEXES = [['run','price','startsAt'],['run','startsAt','price']]
const CANNOT_DO = ['JOIN','GROUP BY','suvaline alamstring']
function neededIndex({equal=[],ranges=[],order=[]}) {
  return [...new Set([...equal,...order,...ranges])]
}
const seatId = n => 'A'+String(n).padStart(2,'0')
const makeEvent = (ref,data) => ref.set(data)
const readEvent = async ref => (await ref.get()).data()
const readAll = async query => (await query.get()).docs.map(doc=>doc.data())
async function makeSeats(ref,n) {
  const batch = ref.firestore.batch()
  for (let i=1;i<=n;i++) batch.set(ref.collection('seats').doc(seatId(i)),{free:true})
  await batch.commit()
}
const markSold = (ref,id) => ref.collection('seats').doc(id).update({free:false})
const allFreeSeats = db => db.collectionGroup('seats').where('free','==',true)
function watchFreeSeats(ref,onChange,onError) {
  return ref.collection('seats').where('free','==',true).onSnapshot(snapshot=>{
    onChange(snapshot.size,snapshot.docChanges().map(c=>[c.type,c.doc.id]))
  },onError)
}
module.exports = {localStore,DOC_LIMIT,PATHS,INDEXES,CANNOT_DO,neededIndex,seatId,makeEvent,readEvent,readAll,makeSeats,markSold,allFreeSeats,watchFreeSeats}
