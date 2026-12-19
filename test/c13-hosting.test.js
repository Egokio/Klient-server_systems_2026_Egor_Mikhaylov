const test = require('node:test')
const assert = require('node:assert/strict')
const { cacheHeader, SPA_REWRITE } = require('../cloud/storage')
const { hosting } = require('../firebase.json')

test('C13: asset cache duration and SPA rewrite', () => {
  assert.equal(cacheHeader('app.a1b2c3d4.js'), 'public, max-age=31536000, immutable')
  assert.equal(cacheHeader('index.html'), 'no-cache')
  assert.equal(cacheHeader('logo.png'), 'public, max-age=3600')
  assert.deepEqual(hosting.rewrites, [SPA_REWRITE])
})
