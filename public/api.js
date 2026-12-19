import {readResponse, createClient, errorToState} from './request.js';
import {requestWithRetry} from './abort.js';

export class ApiError extends Error {
  constructor(message, {kind='unknown', status=null, reason=null}={}) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.reason = reason;
  }
  get repeatable() { return ['network','server','timeout'].includes(this.kind); }
  get forUser() { return errorToState(this).message; }
}
export function toApiError(error) {
  if (error instanceof ApiError) return error;
  const kinds = {TimeoutError:'timeout', AbortError:'abort', SyntaxError:'format'};
  return new ApiError(error.message, {kind:error.kind || kinds[error.name] || 'network',
    status:error.status ?? null, reason:error});
}
export function toEvent(raw) {
  const free = Math.max(0, raw.seats - raw.sold);
  return {...raw, start:new Date(raw.start), free, soldOut:free === 0};
}

export function makeApi({base='/api', fetchFn=fetch, send=fetchFn, timeout=3000, attempts=1}={}) {
  async function request(path, options={}) {
    const headers = {Accept:'application/json'};
    if (options.body) headers['Content-Type'] = 'application/json';
    try {
      return await requestWithRetry(base+path, {send, timeout, attempts, headers, read:readResponse, ...options});
    } catch (error) {
      if (options.signal?.aborted) throw new ApiError(error.message, {kind:'abort', reason:error});
      throw toApiError(error);
    }
  }
  const get = createClient({get:request});
  return {
    async events(search='', signal) {
      const query = search.startsWith('?') ? search : (search ? '?search=' + encodeURIComponent(search) : '');
      const url = '/events' + query;
      const rows = signal ? await request(url,{signal}) : await get(url);
      return rows.map(toEvent);
    },
    async event(id) { return toEvent(await get('/events/'+id)); },
    seatmap(id) { return get('/events/'+id+'/seatmap'); },
    ticket(id) { return get('/tickets/'+id); },
    buyTickets(event, qty) {
      const order = typeof event === 'object' ? event : {event, qty};
      return request('/orders',{method:'POST',body:JSON.stringify(order)});
    }
  };
}

export const RENDER_MODES = {
  server:{roundTrips:1, searchEngine:'HTML-is on sisu kohe olemas'},
  client:{roundTrips:2, searchEngine:'Sisu tekib ainult JavaScripti käivitamisel'},
  api_spa:{roundTrips:3, searchEngine:'Sisu vajab JavaScripti ja lisapäringut'}
};
export function renderMode({html, jsonRequests}) {
  if (jsonRequests > 0) return 'api_spa';
  return html.includes('<script') ? 'client' : 'server';
}
