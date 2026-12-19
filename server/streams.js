import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import {Transform, Writable} from 'node:stream';
import {pipeline, finished} from 'node:stream/promises';
import {once} from 'node:events';
import {StringDecoder} from 'node:string_decoder';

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
  let first = true;
  const decoder = new StringDecoder('utf8');
  function add(stream,line) {
    const clean = line.trimEnd();
    const isHeader = first && clean === 'date,event,tickets';
    first = false;
    if (clean && !isHeader) stream.push(clean.split(','));
  }
  return new Transform({
    readableObjectMode:true,
    transform(chunk, encoding, done) {
      const lines = (rest + decoder.write(chunk)).split('\n');
      rest = lines.pop();
      for (const line of lines) add(this,line);
      done();
    },
    flush(done) {
      rest += decoder.end();
      if (rest) add(this,rest);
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
  let chunks = 0;
  for (const piece of pieces) {
    chunks++;
    if (!output.write(piece)) {
      pauses++;
      await once(output,'drain');
    }
  }
  const done = finished(output);
  output.end();
  await done;
  return {chunks,pauses};
}
