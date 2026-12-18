import {createWriteStream} from 'node:fs';
import {allInMemory,streamRows,summary,writeWithBackpressure} from './streams.js';

const file = 'c06-120.csv';
const mode = process.argv[2];
if (mode === 'make') {
  // 20 baiti reas, 6000 plokki, igaühes 1000 rida.
  const block = '2026-10-04,100001,2\n'.repeat(1000);
  const output = createWriteStream(file,{flags:'wx',highWaterMark:65536});
  console.log('Pause',await writeWithBackpressure(output,Array(6000).fill(block)));
} else if (mode === 'summary') {
  console.log(await summary(file));
} else if (mode === 'memory' || mode === 'stream') {
  const start = process.memoryUsage().rss;
  const rows = mode === 'memory' ? await allInMemory(file) : await streamRows(file);
  const peak = process.resourceUsage().maxRSS * 1024;
  console.log({mode,rows,start,peak,kasvMB:(peak-start)/1000000});
}
