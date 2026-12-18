import { delayedValue } from './async-helpers.js';
export { wait, delayedValue, delayedError } from './async-helpers.js';
export { chain } from './chain-example.js';
export { sequential, parallel, settleAll, withTimeout } from './combinators.js';

export async function chainWithAwait(id, trace = []) {
  trace.push('algus');
  try {
    const value = await delayedValue(id, 5);
    trace.push('sündmus');
    if (value < 1) throw new Error('Puudub');
    return value * 2;
  } catch (error) {
    trace.push(error.message);
    return null;
  } finally {
    trace.push('lõpp');
  }
}
