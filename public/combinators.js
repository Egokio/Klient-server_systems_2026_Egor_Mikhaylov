export async function sequential(jobs) {
  const results = [];
  for (const job of jobs) results.push(await job());
  return results;
}
export function parallel(jobs) {
  return Promise.all(jobs.map(job => job()));
}
export async function settleAll(promises) {
  const fulfilled = [];
  const rejected = [];
  for (const item of await Promise.allSettled(promises)) {
    if (item.status === 'fulfilled') fulfilled.push(item.value);
    else rejected.push(item.reason.message ?? item.reason);
  }
  return { fulfilled, rejected };
}
export function withTimeout(task, ms) {
  let timer;
  const limit = new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new DOMException('Aeg läbi', 'TimeoutError')), ms);
  });
  return Promise.race([task, limit]).finally(() => clearTimeout(timer));
}
