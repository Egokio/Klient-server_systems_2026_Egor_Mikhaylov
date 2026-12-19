export function timeoutSignal(ms, outerSignal) {
  const controller = new AbortController();
  function stop() { controller.abort(outerSignal.reason); }
  if (outerSignal?.aborted) stop();
  else outerSignal?.addEventListener('abort', stop, {once:true});
  const timer = setTimeout(() => controller.abort(new DOMException('Aeg läbi','TimeoutError')), ms);
  function clear() {
    clearTimeout(timer);
    outerSignal?.removeEventListener('abort', stop);
  }
  return {signal:controller.signal, clear};
}

export function shouldRetry(response, err, method='GET') {
  if (!['GET','HEAD','PUT','DELETE','OPTIONS'].includes(method.toUpperCase())) return false;
  if (err) return err.name === 'TimeoutError' || err.name === 'TypeError';
  return response.status === 429 || (response.status >= 500 && response.status < 600);
}

export function waitTime(attempt, {base=200, factor=2, cap=5000, jitter=0}={}) {
  const delay = Math.min(cap, base * factor ** (attempt - 1));
  return Math.round(delay + Math.random() * jitter);
}

export function serverWait(response) {
  const value = response.headers?.get?.('Retry-After');
  if (!value) return null;
  if (/^\d+$/.test(value)) return Number(value) * 1000;
  const remaining = Date.parse(value) - Date.now();
  return Number.isNaN(remaining) ? null : Math.max(0, remaining);
}

function pause(ms, signal) {
  return new Promise((resolve,reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }, ms);
    function cancel() { clearTimeout(timer); reject(signal.reason); }
    signal?.addEventListener('abort', cancel, {once:true});
  });
}

export async function requestWithRetry(url, options={}) {
  const {fetchFn=fetch, send=fetchFn, read, wait=pause, attempts=3, timeout=3000, signal, method='GET', ...init} = options;
  for (let attempt=1; attempt<=attempts; attempt++) {
    const limit = timeoutSignal(timeout, signal);
    let delay = waitTime(attempt, {jitter:100});
    try {
      const response = await send(url, {...init, method, signal:limit.signal});
      if (attempt === attempts || !shouldRetry(response,null,method)) {
        return read ? await read(response) : {response, attempts:attempt};
      }
      delay = Math.max(delay, serverWait(response) ?? 0);
      await response.body?.cancel();
    } catch (error) {
      if (signal?.aborted || attempt === attempts || !shouldRetry(null,error,method)) throw error;
    } finally {
      limit.clear();
    }
    await wait(delay, signal);
  }
  throw new RangeError('Vähemalt üks katse on vajalik');
}
