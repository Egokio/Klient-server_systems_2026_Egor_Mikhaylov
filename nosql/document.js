const { BSON } = require('mongodb')
const DOC_LIMIT = 16 * 1024 * 1024
const FAMILIES = {
  document: {
    example: 'MongoDB sündmuste kataloog',
    fits: 'Sündmus ja tema piiratud kohtade loend ühes dokumendis',
    bad_for: 'Keerukad palju-mitmele seosed ning sagedased ühendpäringud'
  },
  key_value: {
    example: 'Redis sessioonitunnuse hoidmiseks',
    fits: 'Väärtuse kiire leidmine teada oleva võtme järgi',
    bad_for: 'Päring suvalise salvestatud välja järgi ei ole võtme päring'
  },
  column: {
    example: 'Cassandra suure sündmuste voo jaoks',
    fits: 'Palju kirjutusi ja ette teada olevad päringumustrid',
    bad_for: 'Ad hoc päringud seoste ja muutuva otsingutunnuse järgi'
  },
  graph: {
    example: 'Neo4j soovituste ja seoste jaoks',
    fits: 'Korduv liikumine mööda objektide vahelisi seoseid',
    bad_for: 'Lihtsa väärtuse lugemine võtme järgi ei vaja graafi'
  }
}

function normalized(event, seats) {
  const { venueName, venueCity, ...eventWithReference } = event
  return {
    events: [eventWithReference],
    seats: seats.map(seat => ({ ...seat, eventId: event.id }))
  }
}

function denormalized(event, seats) {
  const { venueId, venueName, venueCity, ...eventFields } = event
  return {
    events: [{
      ...eventFields,
      venue: { name: venueName, city: venueCity },
      seats: seats.map(seat => ({ ...seat }))
    }]
  }
}

function duplicationCost({ copies, changesPerDay, readsPerDay }) {
  const writes = copies * changesPerDay
  const savedReads = readsPerDay
  const worth = savedReads > writes
  const reason = worth ? 'Koopia säästab rohkem lugemisi kui lisab kirjutusi.' : 'Hoia viidet, sest koopia ei säästa piisavalt lugemisi.'
  return { writes, savedReads, worth, reason }
}

function checkSize(document) {
  const bytes = BSON.calculateObjectSize(document)
  return { bytes, fits: bytes <= DOC_LIMIT }
}

function growingArray({ bounded }) {
  return { advice: bounded ? 'can nest' : 'own collection' }
}

function pickShape({ readTogether, childrenAvg, childrenGrow, childrenQueriedAlone }) {
  if (!readTogether || childrenGrow || childrenQueriedAlone) return 'reference'
  return childrenAvg > 100 ? 'reference' : 'nested'
}

module.exports = { FAMILIES, normalized, denormalized, duplicationCost, checkSize, DOC_LIMIT, growingArray, pickShape }
