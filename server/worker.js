import {parentPort,workerData,Worker} from 'node:worker_threads';
import http from 'node:http';

function calculate() {
  let total = 0;
  for (let i=0; i<5000000; i++) total += Math.sqrt(i);
  return total;
}
if (workerData === 'calculate') {
  parentPort.postMessage(calculate());
} else {
  // Mõõtja töötab serverist eraldi, et pikk arvutus ei peataks mõõtjat.
  const server = http.createServer((req,res) => {
    if (req.url !== '/heavy') return res.end('OK');
    if (workerData === 'main') return res.end(String(calculate()));
    const worker = new Worker(new URL('./worker.js',import.meta.url),{workerData:'calculate'});
    worker.once('message', result => res.end(String(result)));
    worker.once('error', () => { res.statusCode = 500; res.end(); });
  });
  server.listen(0,'127.0.0.1',() => parentPort.postMessage(server.address().port));
}
