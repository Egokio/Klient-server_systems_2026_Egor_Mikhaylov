export async function readResponse(response) {
  if (!response.ok) {
    const error = new Error('HTTP ' + response.status);
    error.status = response.status;
    error.kind = response.status >= 500 ? 'server' : 'client';
    throw error;
  }
  try {
    return await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) error.kind = 'format';
    throw error;
  }
}

export function stateFromData(rows) {
  if (!rows.length) return {state:'empty', message:'Ükski sündmus ei vasta'};
  return {state:'data', rows};
}

export function errorToState(error) {
  const messages = {network:'Kontrolli võrguühendust', server:'Server ei vasta korralikult',
    client:'Kontrolli päringut', format:'Vastuse vorming on vale', timeout:'Aeg sai täis', abort:null};
  const kind = error.kind || 'network';
  return {state:'err', kind, message:messages[kind]};
}

// Liidan ainult veel pooleli olevad samad GET-id.
export function createClient({get} = {}) {
  const pending = new Map();
  return function load(url) {
    if (!pending.has(url)) {
      const task = Promise.resolve().then(() => get(url)).finally(() => pending.delete(url));
      pending.set(url, task);
    }
    return pending.get(url);
  };
}
