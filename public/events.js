import { events, findById, summary } from './stats.js';
import { setState, readState } from './view.js';
import { traceClick } from './capture-tool.js';

const form = document.querySelector('#search');
const list = document.querySelector('#events');
const info = document.querySelector('#info');
let timer;

function showPrice(id) {
  const event = findById(readState().events, id);
  if (event) info.textContent = summary(event);
}

list.addEventListener('click', e => {
  const button = e.target.closest('button[data-action]');
  if (!button || !list.contains(button)) return;
  const id = Number(button.closest('li').dataset.id);
  if (button.dataset.action === 'info') showPrice(id);
});

function search() {
  clearTimeout(timer);
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  const rows = events.filter(s => s.start >= data.from &&
    s.seats - s.sold >= Number(data.available) && (!data.availableOnly || s.seats > s.sold));
  info.textContent = '';
  setState({ events: rows, search: data.search, sort: data.sort, dir: data.dir, loading: false });
}

form.addEventListener('submit', e => {
  e.preventDefault();
  search();
});
document.querySelector('#search-text').addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(search, 250);
});
document.querySelector('#clear').addEventListener('click', () => {
  form.reset();
  search();
});
search();
traceClick(list);
