import { freeText } from './format.js';

export function row(event) {
  const item = document.createElement('li');
  item.dataset.id = event.id;
  item.className = 'row';
  item.classList.toggle('full', event.free === 0);
  const text = document.createElement('p');
  text.textContent = event.name + ' · ' + event.venue + ' · ' + event.start.replace('T', ' ') + ' · ' + freeText(event.free);
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.action = 'select';
  button.disabled = event.free === 0;
  button.className = 'btn btn-primary';
  const label = document.createElement('span');
  label.textContent = event.free === 0 ? 'Välja müüdud' : 'Vali kohad';
  button.append(label);
  item.append(text, button);
  return item;
}
