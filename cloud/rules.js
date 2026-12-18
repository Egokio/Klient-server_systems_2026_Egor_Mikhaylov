const { onSnapshot } = require('firebase/firestore')
exports.TICKETS = 'Tellimuse lugemiseks peab userId olema kinnitatud kasutaja uid.'
exports.TWO_RESOURCE = 'resource on vana dokument. request.resource näitab seisu pärast kirjutamist.'
exports.RULE_DOES_NOT_FILTER = 'Kõik võimalikud tulemused peavad olema lubatud.'
exports.queryMatchesRule = (uid, filter) => !!uid && filter.userId === uid
exports.ALL_ALLOWED = 'Avatud reeglid ei kaitse andmeid.'
exports.ONLY_SIGNED_IN = 'Ka anonüümsel kasutajal on uid.'
exports.testCases = block => ['omanik', 'teine kasutaja', 'anonüümne', 'sisse logimata', 'korraldaja']
  .map(person => ({ block, person }))
exports.uncoveredBlocks = (blocks, tested) => blocks.filter(block => !tested.includes(block))
exports.LISTENER_COST = 'Alguses kogu tulemus, edasi muutunud dokumendid. Taasühendus võib maksta.'
exports.makeDataLayer = source => {
  let stop
  return {
    subscribe(show, error) {
      if (stop) stop()
      stop = onSnapshot(source, snap => show(snap.docs.map(doc => doc.data()), snap.docChanges().length), error)
      return stop
    },
    unsubscribe() {
      if (stop) stop()
      stop = null
    }
  }
}
