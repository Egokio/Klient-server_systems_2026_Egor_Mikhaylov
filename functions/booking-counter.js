const MARKERS = 'functionEvents'

function documentSegments(path) {
  const segments = path.split('/').filter(Boolean)
  return segments.length % 2 === 0 ? segments : [...segments, '{id}']
}

function isCycle({ triggerPath, writePath }) {
  const observed = documentSegments(triggerPath)
  const written = documentSegments(writePath)
  const placeholder = value => /^\{[^/]+\}$/.test(value)
  const cycle = observed.length === written.length && observed.every((value, i) =>
    value === written[i] || (i % 2 === 1 && (placeholder(value) || placeholder(written[i]))))
  return { cycle, reason: cycle ? 'LÕPUTU TSÜKKEL: ' + observed.at(-2) : null }
}

function applyOnce(db, id, work) {
  const marker = db.collection(MARKERS).doc(id)
  return db.runTransaction(async tx => {
    if ((await tx.get(marker)).exists) return false
    await work(tx)
    tx.create(marker, { done: true })
    return true
  })
}

function makeTrigger({ connect, increment, listens = 'orders', writes = 'events' }) {
  const check = isCycle({ triggerPath: listens, writePath: writes })
  if (check.cycle) throw new Error(check.reason)
  let db
  return async ({ eventId, data }) => {
    if (!eventId || !data?.eventId || !Number.isInteger(data.seats) || data.seats < 1) {
      return { done: false, reason: 'vigased andmed' }
    }
    db ??= connect()
    const done = await applyOnce(db, eventId, tx => {
      const row = db.collection(writes).doc(data.eventId)
      tx.set(row, { changedSeats: increment(data.seats) }, { merge: true })
    })
    return { done, reason: done ? null : 'juba nähtud' }
  }
}

module.exports = { MARKERS, isCycle, applyOnce, makeTrigger }
