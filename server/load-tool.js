// Ainult selle katse enda kohalik server. Üks raske ja üks kerge päring korraga.
import {Worker} from 'node:worker_threads';
import {once} from 'node:events';
import {setTimeout as wait} from 'node:timers/promises';

async function measure(mode) {
  const server = new Worker(new URL('./worker.js',import.meta.url),{workerData:mode});
  try {
    const [port] = await once(server,'message');
    const base = 'http://127.0.0.1:' + port;
    async function request(path) {
      const res = await fetch(base + path);
      if (!res.ok) throw new Error('Katse ebaõnnestus');
      return res.text();
    }
    async function light(end) {
      const times = [];
      while (performance.now() < end) {
        const start = performance.now();
        await request('/light');
        times.push(performance.now()-start);
        await wait(5);
      }
      times.sort((a,b) => a-b);
      return {count:times.length,p95:times[Math.ceil(times.length*0.95)-1].toFixed(3)};
    }
    async function heavy(end) {
      let count = 0;
      while (performance.now() < end) {
        await request('/heavy');
        count++;
      }
      return count;
    }
    // Soojendan ühendust ja arvutust enne mõõtmist.
    await request('/light');
    await request('/heavy');
    await light(performance.now()+150);
    const quiet = await light(performance.now()+2000);
    const end = performance.now()+2000;
    const [jobs,busy] = await Promise.all([heavy(end),light(end)]);
    console.log({mode,quiet,busy,jobs});
  } finally { await server.terminate(); }
}
await measure('main');
await measure('worker');
