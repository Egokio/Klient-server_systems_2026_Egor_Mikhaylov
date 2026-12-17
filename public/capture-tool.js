// Õppekatse eraldi koopial. Päris loendile kuulajaid juurde ei pane.
export function traceClick(list) {
  const copy = list.cloneNode(true);
  const item = copy.querySelector('li');
  if (!item) return;
  const button = item.querySelector('button');
  const log = [];
  function record(e) {
    const phase = ['', 'hõive', 'sihtmärk', 'mullitus'][e.eventPhase];
    const name = e.currentTarget.id ? '#' + e.currentTarget.id : e.currentTarget.localName;
    log.push(phase + ' ' + name);
  }
  copy.addEventListener('click', record, true);
  item.addEventListener('click', record, true);
  button.addEventListener('click', record);
  item.addEventListener('click', record);
  copy.addEventListener('click', record);
  button.click();
  document.querySelector('#phases').textContent = log.join(' → ');
}
