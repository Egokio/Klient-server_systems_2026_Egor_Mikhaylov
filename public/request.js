export async function readResponse(response) {
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    const error = new Error(detail?.err ?? 'HTTP ' + response.status);
    error.status = response.status;
    error.kind = response.status >= 500 || response.status === 429 ? 'server' : 'client';
    throw error;
  }
  try {
    return await response.json();
  } catch {
    const error = new Error('Vastus ei ole kehtiv JSON');
    error.status = response.status;
    error.kind = 'format';
    throw error;
  }
}

export function stateFromData(rows) {
  if (!Array.isArray(rows)) return errorToState({kind:'format'});
  if (!rows.length) return {state:'empty', message:'Ükski sündmus ei vasta otsingule.'};
  return {state:'data', rows};
}

export function errorToState(error) {
  const messages = {network:'Ühendus puudub. Kontrolli võrku.', server:'Server ei vasta. Proovi hiljem uuesti.',
    client:error.message, format:'Server saatis vigase vastuse.', timeout:'Server ei vastanud õigeaegselt.', abort:null};
  const kind = error.kind || 'network';
  return {state:'err', kind, message:messages[kind]};
}

// Liidan ainult veel pooleli olevad samad GET-id.
export function createClient({get, fetchFn=fetch} = {}) {
  const pending = new Map();
  function load(url) {
    if (!pending.has(url)) {
      const task = Promise.resolve().then(async () => {
        if (get) return get(url);
        try {
          return stateFromData(await readResponse(await fetchFn(url)));
        } catch (error) {
          return errorToState(error);
        }
      }).finally(() => pending.delete(url));
      pending.set(url, task);
    }
    return pending.get(url);
  }
  return get ? load : {
    events(search='') {
      return load('/api/events' + (search ? '?search=' + encodeURIComponent(search) : ''));
    },
    inFlightCount: () => pending.size
  };
}
