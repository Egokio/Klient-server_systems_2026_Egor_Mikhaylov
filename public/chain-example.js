import { delayedValue } from './async-helpers.js';

export function chain(id, trace = []) {
  trace.push('algus');
  return delayedValue(id, 5).then(value => {
    trace.push('sündmus');
    if (value < 1) throw new Error('Puudub');
    return value * 2;
  }).catch(error => {
    trace.push(error.message);
    return null;
  }).finally(() => {
    trace.push('lõpp');
    return 99;
  });
}
