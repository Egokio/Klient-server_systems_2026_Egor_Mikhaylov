import { freeText } from './format.js';

export function row(event) {
  const item = document.createElement('li');
  item.dataset.id = event.id;
  const text = document.createElement('p');
  text.textContent = event.name + ' · ' + event.venue + ' · ' + event.start.replace('T', ' ') + ' · ' + freeText(event.free);
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.action = 'info';
  button.className = 'btn btn-primary';
  const label = document.createElement('span');
  label.textContent = 'Vaata hinda';
  button.append(label);
  item.append(text, button);
  return item;
}
