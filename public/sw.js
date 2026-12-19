const version = 'piletikassa-v3';
const shell = ['/', '/index.html', '/pilet.html', '/api.js', '/request.js', '/abort.js'];

export async function install() {
  const cache = await caches.open(version);
  await cache.addAll(shell);
  await self.skipWaiting();
}
export async function activate() {
  for (const name of await caches.keys()) {
    if (/^piletikassa-v[0-9]+$/.test(name) && name !== version) await caches.delete(name);
  }
  await self.clients.claim();
}
export function pick(url) {
  const {pathname, search} = new URL(url, 'http://localhost:3055');
  if (pathname === '/api/events') return 'network-first';
  if (!search && /^\/api\/tickets\/\d+$/.test(pathname)) return 'stale-while-revalidate';
  if (!search && shell.includes(pathname)) return 'shell-first';
  return 'network-only';
}
export async function shellFirst(request, {cache, fetchFn=fetch}) {
  const old = await cache.match(request);
  return old || update(request, cache, fetchFn);
}
async function update(request, cache, fetchFn, signal) {
  const response = await fetchFn(request, {signal});
  const control = response.headers?.get?.('Cache-Control') || '';
  if (response.ok && !/private|no-store/i.test(control)) {
    await cache.put(request, response.clone());
  }
  return response;
}
export async function networkFirst(request, {cache, fetchFn=fetch, timeout=1500}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await update(request, cache, fetchFn, controller.signal);
  } catch (error) {
    const old = await cache.match(request);
    if (old) return old;
    throw error;
  } finally { clearTimeout(timer); }
}
export async function staleWhileRevalidate(request, {cache, fetchFn=fetch, event, awaitBackground=false}) {
  const old = await cache.match(request);
  const fresh = update(request, cache, fetchFn);
  if (!old) return fresh;
  const background = fresh.catch(() => {});
  if (event) event.waitUntil(background);
  if (awaitBackground) await background;
  return old;
}
async function respond(event, strategy) {
  const cache = await caches.open(version);
  if (strategy === 'shell-first') return shellFirst(event.request,{cache});
  if (strategy === 'network-first') return networkFirst(event.request,{cache});
  return staleWhileRevalidate(event.request,{cache,event});
}
if (typeof self !== 'undefined' && self.clients) {
  self.addEventListener('install', event => event.waitUntil(install()));
  self.addEventListener('activate', event => event.waitUntil(activate()));
  self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    const strategy = pick(req.url);
    if (strategy !== 'network-only') event.respondWith(respond(event,strategy));
  });
}
