import { save } from './draft.js';

const key = 'piletikassa:selection';
let timer;

export function saveLater(data, delay = 400) {
  clearTimeout(timer);
  timer = setTimeout(() => save(data), delay);
}

export function setSelection(seats) {
  try {
    sessionStorage.setItem(key, JSON.stringify(seats));
  } catch {
    // The rest of the exercise still works without browser storage.
  }
}

export function readSelection() {
  try {
    const value = JSON.parse(sessionStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
