function citySummary({ city } = {}) {
  return [
    { $match: city ? { 'venue.city': city } : {} },
    {
      $group: {
        _id: '$venue.city',
        eventCount: { $sum: 1 },
        avgPrice: { $avg: '$price' }
      }
    },
    { $sort: { eventCount: -1, _id: 1 } },
    { $project: { _id: 0, city: '$_id', eventCount: 1, avgPrice: { $round: ['$avgPrice', 2] } } }
  ]
}

const countByCity = { $group: { _id: '$venue.city', eventCount: { $sum: 1 } } }
const GOOD_ORDER = [{ $match: { 'venue.city': 'Tartu' } }, countByCity]
const BAD_ORDER = [countByCity, { $match: { _id: 'Tartu' } }]

function orderSummary() {
  return [
    { $lookup: { from: 'tickets', localField: '_id', foreignField: 'eventId', as: 'tickets' } },
    { $project: {
      _id: 0, name: 1, seatCount: 1,
      sold: { $size: '$tickets' },
      free: { $subtract: ['$seatCount', { $size: '$tickets' }] }
    } }
  ]
}

function stageNames(pipeline) {
  return pipeline.map(stage => Object.keys(stage)[0])
}

function filterIsFirst(pipeline) {
  const matchPosition = stageNames(pipeline).indexOf('$match')
  if (matchPosition < 0) return { ok: true, reason: 'Konveieris ei ole filtrit.' }
  if (matchPosition === 0) return { ok: true, reason: 'Filter on 1. etapis.' }
  return { ok: false, reason: 'Filter on ' + (matchPosition + 1) + '. etapis.' }
}

async function aggregateAsStream(db, pipeline, visit) {
  let count = 0
  for await (const row of db.collection('events').aggregate(pipeline, { allowDiskUse: true })) {
    await visit(row)
    count++
  }
  return count
}

const LIMITS = {
  document: '16 MiB dokumendi kohta',
  result: 'Kursor loeb tulemusi osade kaupa',
  stage: '100 MiB mälu etapi kohta'
}

function adviseSummary({ timesPerDay, accuracyNeed }) {
  return timesPerDay >= 1000 && accuracyNeed === 'instant' ? 'counter in document' : 'pipeline'
}

module.exports = { GOOD_ORDER, BAD_ORDER, citySummary, orderSummary, stageNames, filterIsFirst, aggregateAsStream, LIMITS, adviseSummary }
