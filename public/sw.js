const version = 'piletikassa-v3';
const shell = ['/', '/pilet.html', '/api.js', '/request.js', '/abort.js'];

async function install() {
  const cache = await caches.open(version);
  await cache.addAll(shell);
  await self.skipWaiting();
}
async function activate() {
  for (const name of await caches.keys()) {
    if (/^piletikassa-v[0-9]+$/.test(name) && name !== version) await caches.delete(name);
  }
  await self.clients.claim();
}
function pick(url) {
  const {pathname, search} = new URL(url, 'http://localhost:3055');
  if (search) return 'network-only';
  if (shell.includes(pathname)) return 'shell';
  if (pathname === '/api/events') return 'network-first';
  if (pathname === '/api/tickets/1') return 'swr'; // ainult väljamõeldud pilet
  return 'network-only';
}
async function shellFirst(request, cache) {
  return await cache.match(request) || fetch(request);
}
async function update(request, cache, signal) {
  const response = await fetch(request, {signal});
  if (response.ok && !response.headers.get('Cache-Control')?.includes('no-store')) {
    await cache.put(request, response.clone());
  }
  return response;
}
async function networkFirst(request, cache, ms=1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await update(request, cache, controller.signal);
  } catch (error) {
    const old = await cache.match(request);
    if (old) return old;
    throw error;
  } finally { clearTimeout(timer); }
}
async function staleWhileRevalidate(request, cache, event) {
  const old = await cache.match(request);
  const fresh = update(request, cache);
  if (!old) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return old;
}
async function respond(event, strategy) {
  const cache = await caches.open(version);
  if (strategy === 'shell') return shellFirst(event.request,cache);
  if (strategy === 'network-first') return networkFirst(event.request,cache);
  return staleWhileRevalidate(event.request,cache,event);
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
// Node.js-is saab samu funktsioone katsetada õppeandmetega.
if (typeof module !== 'undefined') module.exports = {install, activate, pick, shellFirst, networkFirst, staleWhileRevalidate};
