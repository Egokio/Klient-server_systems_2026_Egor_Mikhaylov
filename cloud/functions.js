const { FieldValue } = require('firebase-admin/firestore')
const booking = require('../functions/booking-counter')

exports.TRIGGERS = {
  http: {
    fits: 'Töö, mida klient EI SAA reeglitega teha: näiteks mitu teenust ühe päringuga.',
    badFor: 'Avaliku dokumendi lugemine on lisatasu, kui klient saab seda ise lugeda.'
  },
  firestore: {
    fits: 'Pärast tellimust uuenda sündmuse loendurit.',
    badFor: 'Vale kirjutuse ennetamine.'
  }
}
exports.TRIGGER_LIMIT = 'Päästik töötab PÄRAST kirjutust. Ennetamine on turvareeglite ülesanne.'
exports.MARKERS = booking.MARKERS
exports.COUNTER = {
  correct: 'FieldValue.increment liidab summa andmebaasis atomaarse tehingu sees.',
  wrong: 'Eraldi lugemisel ja kirjutamisel kaotavad kaks samaaegset kutset osa tööst.'
}
exports.CONNECTION_PLACE = {
  correct: 'Hoia ühendust mooduli muutujas, kuid loo see laisalt esimese töö jaoks.',
  wrong: 'Ära algata kulukat ühendust mooduli tipus enne esimest kutset.'
}
exports.EMULATORS = { auth: 9099, firestore: 8085, storage: 9199, functions: 5001, hosting: 5000, ui: 4000 }
exports.EMULATOR_DIFFERS = [
  'komposiitindeksid ei pruugi emulaatoris puudumisel viga anda',
  'kohalik kasutus ei näita pilvekvooti ega hinda',
  'külmkäivitus: kohalik uus käsitleja ei mõõda pilve konteineri käivitusaega'
]
exports.BLAZE = { claim: 'pangakaart', risk: 'Lõputu käivitumine suurendab kutsete ja kirjutuste hulka.' }
exports.COLD_START = {
  increases: ['suurem sõltuvuste hulk', 'pikem ühenduse loomine', 'raske töö enne kutset']
}
exports.DATA = {
  exportCmd: 'firebase emulators:export ./emulator-data --project demo-piletikassa',
  importCmd: 'firebase emulators:start --import=./emulator-data --project demo-piletikassa'
}
exports.isCycle = booking.isCycle
exports.applyOnce = booking.applyOnce
exports.makeTrigger = options => booking.makeTrigger({
  ...options,
  increment: seats => FieldValue.increment(seats)
})

exports.makeFirebaseJson = () => {
  const emulators = Object.fromEntries(Object.entries(exports.EMULATORS).map(([name, port]) =>
    [name, { host: '127.0.0.1', port }]))
  emulators.ui.enabled = false
  return {
    firestore: { rules: 'firestore.rules' },
    storage: { rules: 'storage.rules' },
    functions: [{ source: 'functions' }],
    hosting: { public: 'cloud/site', rewrites: [{ source: '**', destination: '/index.html' }] },
    emulators
  }
}
