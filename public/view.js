import { events, list, sortBy } from './stats.js';
import { draw } from './draw.js';

let state = { events: [], sort: 'start', dir: 'asc', search: '', loading: true };

export function forView(state) {
  const query = state.search.trim().toLocaleLowerCase('et');
  const found = list(state.events).filter(s =>
    s.name.toLocaleLowerCase('et').includes(query) ||
    s.venue.toLocaleLowerCase('et').includes(query));
  const rows = sortBy(found, state.sort, state.dir);
  if (state.loading) return { rows: [], state: 'loading' };
  return { rows, state: rows.length ? 'ready' : 'empty' };
}

export function readState() {
  return structuredClone(state);
}

export function setState(changes) {
  state = { ...state, ...structuredClone(changes) };
  const view = forView(state);
  draw(view.rows, view.state);
}

// The Ex3 starter loads this module directly. Ex4 initializes through events.js.
if (globalThis.document?.querySelector('script[type="module"][src$="view.js"]')) {
  setState({ events, loading: false });
}
