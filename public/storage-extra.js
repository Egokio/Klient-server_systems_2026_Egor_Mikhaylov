import { read, save, remove } from './draft.js';

const form = document.querySelector('#purchase');
const eventField = form.querySelector('#event');
const count = form.querySelector('#count');
const status = document.querySelector('#draft-status');
const draft = read();
if (draft) {
  eventField.value = draft.event ?? '';
  count.value = draft.count ?? '';
  status.textContent = 'Valik taastatud.';
}

let timer;
function saveLater() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const ok = save({ event: eventField.value, count: count.value });
    status.textContent = ok ? 'Valik salvestatud.' : 'Valikut ei saanud salvestada.';
  }, 250);
}
eventField.addEventListener('input', saveLater);
count.addEventListener('input', saveLater);
document.querySelector('#forget').onclick = () => {
  clearTimeout(timer);
  status.textContent = remove() ? 'Mustand kustutatud.' : 'Kustutamine ei õnnestunud.';
};
