const KEY = 'piletikassa:draft';
const VERSION = 2;

export function remove(store) {
  try {
    (store ?? localStorage).removeItem(KEY);
    return true;
  } catch { return false; }
}

export function read(store) {
  try {
    const raw = (store ?? localStorage).getItem(KEY);
    if (raw === null) return null;
    const entry = JSON.parse(raw);
    if (entry?.version !== VERSION || !entry.data || typeof entry.data !== 'object') {
      remove(store);
      return null;
    }
    return entry.data;
  } catch { return null; }
}

export function save(data, store) {
  try {
    const text = JSON.stringify({ version: VERSION, data });
    (store ?? localStorage).setItem(KEY, text);
    return true;
  } catch { return false; }
}
