import { row } from './row-builder.js';

export function draw(rows, state) {
  const messages = { loading: 'Laadin…', empty: 'Ei leidnud sündmusi.', ready: 'Leitud ' + rows.length };
  const count = document.querySelector('#count, #status');
  count.textContent = messages[state];
  document.querySelector('#events').replaceChildren(...rows.map(row));
}
