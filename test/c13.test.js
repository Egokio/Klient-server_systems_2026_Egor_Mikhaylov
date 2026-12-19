const test = require('node:test')
const assert = require('node:assert/strict')
const model = require('../cloud/db')
const access = require('../cloud/auth')
const choice = require('../cloud/choice')
const rules = require('../cloud/rules')
const images = require('../cloud/storage')
const functions = require('../cloud/functions')

test('Ex1 ja Ex6 – omaniku kontroll ja kulu', async () => {
  const check = model.makeAdminGuard(async () => ({ userId: 'a' }))
  assert.equal(await check({ uid: 'a' }, '1', { note: 'tere' }), 200)
  assert.equal(await check({ uid: 'b' }, '1', { note: 'tere' }), 404)
  assert.equal(await check({ uid: 'b', role: 'admin' }, '1', { note: 'tere' }), 200)
  for (const key of ['price', 'state']) assert.equal(await check({ uid: 'a' }, '1', { [key]: 1 }), 400)
  assert.equal(model.suitableSdk({ where: 'browser' }), 'client'); assert.deepEqual(model.readsPerDay({ listenerCount: 1, docCount: 100, changesPerHourPerDoc: 60 }), { first: 100, changes: 144000, total: 144100 })
  assert.equal(model.fitsSpark(50000), true)
  assert.equal(model.fitsSpark(100000), false)
  assert.equal(choice.readCost({ docCount: 100, timesPerDay: 1000, pricePerMillion: 0.6 }).eurPerMonth.toFixed(2), '1.80')
  assert.equal(choice.readCost({ docCount: 0, timesPerDay: 1000 }).perDay, 1000)
  assert.equal(choice.lockLevel({ usesRules: true, usesAuth: true, usesListeners: true }).points, 3)
  assert.equal(choice.lockLevel({}).points, 0)
  assert.equal(access.requireAccess(null), 401)
  assert.deepEqual(functions.isCycle({ triggerPath: 'orders/{id}', writePath: 'events/{id}' }),
    { cycle: false, reason: null })
  assert.equal(functions.isCycle({
    triggerPath: 'events/{id}/seats/{id}', writePath: 'events/first/seats/1'
  }).cycle, true)
  assert.equal(functions.isCycle({
    triggerPath: 'events/{id}/seats/{id}', writePath: 'events/first'
  }).cycle, false)
  assert.deepEqual(functions.makeFirebaseJson(), require('../firebase.json'))
})

test('Kohalik Firebase', { skip: process.env.C13_TEST !== 'yes', timeout: 90000 }, async t => {
  const host = '127.0.0.1'
  const ports = {
    auth: Number(process.env.C13_AUTH_PORT ?? functions.EMULATORS.auth),
    firestore: Number(process.env.C13_FIRESTORE_PORT ?? functions.EMULATORS.firestore),
    storage: Number(process.env.C13_STORAGE_PORT ?? functions.EMULATORS.storage),
    hosting: Number(process.env.C13_HOSTING_PORT ?? functions.EMULATORS.hosting)
  }
  process.env.FIREBASE_AUTH_EMULATOR_HOST = host + ':' + ports.auth
  process.env.FIRESTORE_EMULATOR_HOST = host + ':' + ports.firestore
  const projectId = 'demo-piletikassa'
  const admin = require('firebase-admin/app')
  const server = admin.initializeApp({ projectId })
  const users = require('firebase-admin/auth').getAuth(server)
  const db = require('firebase-admin/firestore').getFirestore(server)
  const app = require('firebase/app')
  const A = require('firebase/auth')
  const F = require('firebase/firestore')
  const S = require('firebase/storage')
  const id = crypto.randomUUID()
  const clients = []
  t.after(async () => {
    for (const client of clients) await app.deleteApp(client)
    await db.terminate()
    await admin.deleteApp(server)
  })
  function client(name) {
    const instance = app.initializeApp({ projectId, apiKey: 'demo', storageBucket: projectId + '.appspot.com' }, name)
    clients.push(instance)
    const auth = A.initializeAuth(instance, { persistence: A.inMemoryPersistence })
    A.connectAuthEmulator(auth, 'http://' + host + ':' + ports.auth, { disableWarnings: true })
    const store = F.getFirestore(instance)
    F.connectFirestoreEmulator(store, host, ports.firestore)
    const storage = S.getStorage(instance)
    S.connectStorageEmulator(storage, host, ports.storage)
    return { auth, store, storage }
  }
  const own = client('oma')
  const guest = client('külaline')
  const other = client('teine')
  const event = db.doc('events/' + id)
  await t.test('Ex2 – roll ja märgi uuendamine', async () => {
    const anon = await A.signInAnonymously(guest.auth)
    assert.equal((await anon.user.getIdTokenResult()).signInProvider, 'anonymous')
    for (const person of [own, other]) {
      const email = crypto.randomUUID() + '@example.test'
      const password = crypto.randomUUID()
      const user = await users.createUser({ email, password, emailVerified: true })
      await users.setCustomUserClaims(user.uid, { eventId: person === own ? id : crypto.randomUUID() })
      await A.signInWithEmailAndPassword(person.auth, email, password)
      await access.setRole(users, user.uid, 'organizer')
      const current = person.auth.currentUser
      assert.equal((await current.getIdTokenResult()).claims.role, undefined)
      const fresh = await current.getIdTokenResult(true)
      assert.ok(fresh.claims.eventId)
      const req = { headers: { authorization: 'Bearer ' + fresh.token } }
      await access.makeAuth(users)(req, {}, () => {})
      assert.equal(access.requireAccess(req.user, 'organizer'), 200)
    }
  })
  const uid = own.auth.currentUser.uid
  await t.test('Ex3 – dokumendid ja päringud', async () => {
    await F.setDoc(F.doc(own.store, event.path), { title: 'Kontsert', organizerId: uid })
    assert.equal((await F.getDoc(F.doc(guest.store, event.path))).data().title, 'Kontsert')
    const seat = event.path + '/seats/1'
    await F.setDoc(F.doc(own.store, seat), { free: true })
    await F.getDoc(F.doc(own.store, seat))
    const denied = error => error.code === 'permission-denied'
    await assert.rejects(F.setDoc(F.doc(other.store, event.path + '/seats/3'), { free: true }), denied)
    await assert.rejects(F.getDoc(F.doc(guest.store, seat)), denied)
    await assert.rejects(F.getDocs(F.collection(guest.store, event.path + '/seats')), denied)
    await db.doc('profiles/' + uid).set({ name: 'Test' })
    await F.getDoc(F.doc(own.store, 'profiles/' + uid))
    await assert.rejects(F.getDoc(F.doc(other.store, 'profiles/' + uid)), denied)
    const path = 'orders/' + id
    await db.doc(path).set({ userId: uid })
    assert.ok((await F.getDoc(F.doc(own.store, path))).exists())
    for (const person of [guest, other]) await assert.rejects(F.getDoc(F.doc(person.store, path)), denied)
    const orders = F.collection(own.store, 'orders')
    assert.equal((await F.getDocs(F.query(orders, F.where('userId', '==', uid)))).size, 1)
    await assert.rejects(F.getDocs(orders), denied)
  })
  await t.test('Ex3 – kuulaja', { timeout: 12000 }, async () => {
    const layer = rules.makeDataLayer(F.collection(own.store, event.path + '/seats'))
    const calls = []
    try {
      await new Promise((resolve, reject) => layer.subscribe((rows, changes) => {
        calls.push([rows.length, changes])
        if (calls.length === 1) event.collection('seats').doc('2').set({ free: true }).catch(reject)
        else resolve()
      }, reject))
    } finally { layer.unsubscribe() }
    await event.collection('seats').doc('2').update({ free: false })
    await new Promise(resolve => setTimeout(resolve, 300))
    assert.deepEqual(calls, [[1, 1], [2, 1]])
  })
  await t.test('Ex4 – oma PNG ja majutus', async () => {
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64')
    const file = await images.uploadEventImage(own.storage, id, 'pilt.png', png)
    assert.equal((await S.getMetadata(file.ref)).customMetadata.originalName, 'pilt.png')
    await assert.rejects(S.getMetadata(S.ref(other.storage, file.ref.fullPath)), e => e.code === 'storage/unauthorized')
    await S.deleteObject(file.ref)
    const denied = e => e.code === 'storage/unauthorized'
    await assert.rejects(images.uploadEventImage(other.storage, id, 'pilt.png', png), denied)
    await assert.rejects(images.uploadEventImage(own.storage, id, 'suur.png', Buffer.alloc(3145728)), denied)
    const sample = S.ref(own.storage, images.safePath(id, 'proov.png'))
    await assert.rejects(S.uploadBytes(sample, Buffer.from('tere'), { contentType: 'text/plain' }), denied)
    await assert.rejects(S.uploadBytes(sample, Buffer.from('tere')), denied)
    const page = await fetch('http://' + host + ':' + ports.hosting + '/kontsert')
    assert.match(await page.text(), /Piletikassa/)
  })
  await t.test('Ex5 – kordused kahes eksemplaris', async () => {
    let connections = 0
    function connect() { connections++; return db }
    assert.throws(() => functions.makeTrigger({ connect, listens: 'events', writes: 'events' }), /LÕPUTU TSÜKKEL/)
    const first = functions.makeTrigger({ connect })
    const second = functions.makeTrigger({ connect })
    assert.equal(connections, 0)
    const a = { eventId: id + 'a', data: { eventId: id, seats: 2 } }
    const b = { eventId: id + 'b', data: { eventId: id, seats: 3 } }
    const results = await Promise.all([first(a), second(a), first(a), second(b), first(b)])
    assert.equal(results.filter(result => result.done).length, 2)
    assert.equal((await event.get()).data().changedSeats, 5)
    for (const suffix of ['a', 'b']) {
      assert.equal((await db.collection(functions.MARKERS).doc(id + suffix).get()).exists, true)
    }
    const failed = id + '-failed'
    await assert.rejects(functions.applyOnce(db, failed, async () => {
      await Promise.resolve()
      throw new Error('proov')
    }), /proov/)
    assert.equal((await db.collection(functions.MARKERS).doc(failed).get()).exists, false)
    assert.equal(await functions.applyOnce(db, failed, () => {}), true)
    assert.equal(connections, 2)
  })
})
