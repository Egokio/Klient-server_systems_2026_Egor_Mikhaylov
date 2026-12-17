import { row } from './row-builder.js';

export function draw(rows, state) {
  const messages = { loading: 'Laadin…', empty: 'Ei leidnud sündmusi.', ready: 'Leitud ' + rows.length };
  document.querySelector('#status').textContent = messages[state];
  document.querySelector('#events').replaceChildren(...rows.map(row));
}
