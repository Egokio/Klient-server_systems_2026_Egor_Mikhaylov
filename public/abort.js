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

export function waitTime(step, jitter=true) {
  const extra = jitter ? Math.floor(Math.random()*100) : 0;
  return Math.min(5000, 200 * 2 ** step + extra);
}
export function serverWait(value) {
  if (!value) return 0;
  if (Number.isFinite(Number(value))) return Math.max(0, Number(value)*1000);
  return Math.max(0, Date.parse(value) - Date.now()) || 0;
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
  const {send, read, attempts=3, timeout=3000, signal, method='GET', ...init} = options;
  for (let i=0; i<attempts; i++) {
    signal?.throwIfAborted();
    const limit = timeoutSignal(timeout, signal);
    let delay = waitTime(i);
    try {
      const response = await send(url, {...init, method, signal:limit.signal});
      if (i+1 === attempts || !shouldRetry(response,null,method)) {
        return read ? await read(response) : response;
      }
      delay = Math.max(delay, serverWait(response.headers?.get('Retry-After')));
      await response.body?.cancel();
    } catch (error) {
      if (signal?.aborted || i+1 === attempts || !shouldRetry(null,error,method)) throw error;
    } finally {
      limit.clear();
    }
    await pause(delay, signal);
  }
}
