import {readResponse, createClient, errorToState} from './request.js';
import {requestWithRetry} from './abort.js';

export class ApiError extends Error {
  constructor(kind, status) {
    super(kind);
    this.kind = kind;
    this.status = status;
    this.repeatable = ['network','timeout','server'].includes(kind) || status === 429;
    this.forUser = errorToState(this).message;
  }
}
export function toApiError(error) {
  if (error instanceof ApiError) return error;
  const kinds = {TimeoutError:'timeout', AbortError:'abort', SyntaxError:'format'};
  return new ApiError(error.kind || kinds[error.name] || 'network', error.status);
}
export function toEvent(raw) {
  const free = Math.max(0, raw.seats - raw.sold);
  return {...raw, start:new Date(raw.start), free, soldOut:free === 0};
}

export function makeApi({base='/api', send=fetch, timeout=3000, attempts=3}={}) {
  async function request(path, options={}) {
    const headers = {Accept:'application/json'};
    if (options.body) headers['Content-Type'] = 'application/json';
    try {
      return await requestWithRetry(base+path, {send, timeout, attempts, headers, read:readResponse, ...options});
    } catch (error) { throw toApiError(error); }
  }
  const get = createClient({get:request});
  return {
    async events(query='', signal) {
      const url = '/events' + query;
      const rows = signal ? await request(url,{signal}) : await get(url);
      return (rows.rows ?? rows).map(toEvent);
    },
    async event(id) { return toEvent(await get('/events/'+id)); },
    seatmap(id) { return get('/events/'+id+'/seatmap'); },
    ticket(id) { return get('/tickets/'+id); },
    buyTickets(order) { return request('/orders',{method:'POST',body:JSON.stringify(order)}); }
  };
}

export const RENDER_MODES = {
  server:{roundTrips:1, searchEngine:true},
  client:{roundTrips:2, searchEngine:false},
  api_spa:{roundTrips:3, searchEngine:false}
};
// Lihtne mudel kolme õppenäite jaoks, JSON-päringud on järjest.
export function renderMode({html, jsonRequests}) {
  if (html && jsonRequests === 0) return 'server';
  return jsonRequests === 1 ? 'client' : 'api_spa';
}

// C07 saab baas-URL-i serveri keskkonnast. C05 töötab endise kujuga edasi.
export async function connectApi() {
  const settings = await readResponse(await fetch('/settings'));
  return makeApi({base:settings.base});
}
