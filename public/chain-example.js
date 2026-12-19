import { delayedValue } from './async-helpers.js';

export function chain(id) {
  const trace = [];
  return delayedValue({id, name:'Sügiskontsert'}, 5).then(event => {
    trace.push('sain sündmuse', 'lisasin hinna');
    return {...event, price:24};
  }).catch(error => {
    trace.push('err: ' + error.message);
    return null;
  }).finally(() => {
    trace.push('finally');
    return 99;
  }).then(result => ({result, trace}));
}
