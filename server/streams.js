import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import {Transform, Writable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {once} from 'node:events';
import {StringDecoder} from 'node:string_decoder';

// Lihtne CSV ilma jutumärkide ja päisereata.
export async function allInMemory(file) {
  const buffer = await readFile(file);
  const rows = buffer.toString().split('\n');
  return rows.length - (rows.at(-1) === '' ? 1 : 0);
}
export async function streamRows(file) {
  const lines = createInterface({input:createReadStream(file), crlfDelay:Infinity});
  let count = 0;
  for await (const line of lines) count++;
  return count;
}
export function csvToRows() {
  let rest = '';
  const decoder = new StringDecoder('utf8');
  return new Transform({
    readableObjectMode:true,
    transform(chunk, encoding, done) {
      const lines = (rest + decoder.write(chunk)).split('\n');
      rest = lines.pop();
      for (const line of lines) this.push(line.trimEnd().split(','));
      done();
    },
    flush(done) {
      rest += decoder.end();
      if (rest) this.push(rest.trimEnd().split(','));
      done();
    }
  });
}
export async function summary(file) {
  let rows = 0;
  let tickets = 0;
  const counter = new Writable({objectMode:true, write(row,encoding,done) {
    rows++;
    tickets += Number(row[2]);
    done();
  }});
  await pipeline(createReadStream(file),csvToRows(),counter);
  return {rows,tickets};
}
export function sendAsStream(res,file) {
  return pipeline(createReadStream(file),res);
}
export async function writeWithBackpressure(output, pieces) {
  let pauses = 0;
  for (const piece of pieces) {
    if (!output.write(piece)) {
      pauses++;
      await once(output,'drain');
    }
  }
  output.end();
  await once(output,'finish');
  return pauses;
}
