import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable,Writable} from 'node:stream';
import {csvToRows,sendAsStream} from '../server/streams.js';

test('Seitsmebaidised tükid ja reavahetuseta lõpp',async () => {
  const text = Buffer.from('2026-10-04,1,2\n2026-10-05,2,3');
  const pieces = [];
  for (let i=0; i<text.length; i+=7) pieces.push(text.subarray(i,i+7));
  const rows = [];
  for await (const row of Readable.from(pieces).pipe(csvToRows())) rows.push(row);
  assert.deepEqual(rows,[['2026-10-04','1','2'],['2026-10-05','2','3']]);
});
test('Fail liigub kirjutatavasse voogu',async () => {
  let text = '';
  const output = new Writable({write(chunk,enc,done) { text += chunk; done(); }});
  await sendAsStream(output,'server/events.json');
  assert.equal(JSON.parse(text).length,2);
});
