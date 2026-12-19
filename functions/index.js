const { getApps, initializeApp } = require('firebase-admin/app')
const { getFirestore, FieldValue } = require('firebase-admin/firestore')
const { onDocumentCreated } = require('firebase-functions/v2/firestore')
const { makeTrigger } = require('./booking-counter')

const countSeats = makeTrigger({
  increment: seats => FieldValue.increment(seats),
  connect() {
    const app = getApps().find(item => item.name === '[DEFAULT]') ?? initializeApp()
    return getFirestore(app)
  }
})

exports.bookingCounter = onDocumentCreated('orders/{id}', event => {
  return countSeats({ eventId: event.id, data: event.data?.data() })
})
