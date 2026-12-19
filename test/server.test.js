import test from 'node:test';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {writeReport,readEvents,versionRange} from '../server/env.js';
import {readConfig,configForLog} from '../server/plain.js';
import {makeErrorResponse,Conflict} from '../server/errors.js';
import {errorMiddleware} from '../server/middleware.js';

test('Aruanne ja sündmused',async t => {
  const dir = await mkdtemp(join(tmpdir(),'c06-'));
  t.after(() => rm(dir,{recursive:true,force:true}));
  const file = join(dir,'minu aruanne.txt');
  await writeReport(file,'vana');
  await writeReport(file,'uus');
  assert.equal(await readFile(file,'utf8'),'uus');
  assert.equal((await readEvents()).length,2);
  assert.equal(versionRange('^5.1.0'),'>=5.1.0 <6.0.0');
});
test('Seadistus',() => {
  assert.throws(()=>readConfig({DB_URL:' '}),/DB_URL, SESSION_SECRET/);
  const env = {DB_URL:'memory:',APP_SECRET:'näide'};
  assert.throws(()=>readConfig({...env,PORT:'70000'}),RangeError);
  assert.equal(configForLog(readConfig(env)).sessionKey,'***');
});
test('Oodatav ja ootamatu viga',() => {
  const format = makeErrorResponse();
  const err = new Error('test');
  assert.equal(format(new Conflict(0)).code,409);
  assert.equal(format(err).code,500);
  assert.equal(format(err).body.stack,undefined);
  assert.ok(makeErrorResponse({isDev:true})(err).body.stack);
});
test('Pärast päiseid läheb viga edasi',() => {
  const err = new Error('test');
  let passed;
  const handle = errorMiddleware(false);
  assert.equal(handle.length,4);
  handle(err,{}, {headersSent:true}, error => {passed=error;});
  assert.equal(passed,err);
});
