function threeQueues() {
  console.log('algus');
  setTimeout(() => console.log('setTimeout 0'), 0);
  Promise.resolve().then(() => console.log('Promise.then'));
  queueMicrotask(() => console.log('queueMicrotask'));
  console.log('lõpp');
}

function microBeforeMacro() {
  setTimeout(() => console.log('makro 1'), 0);
  setTimeout(() => console.log('makro 2'), 0);
  Promise.resolve().then(() => console.log('mikro 1'))
    .then(() => console.log('mikro 2')).then(() => console.log('mikro 3'));
}

function delay(a, b) {
  const start = performance.now();
  setTimeout(() => console.log('Tegelik aeg', Math.round(performance.now() - start), 'ms'), a);
  while (performance.now() - start < b) { /* ainult selle katse jaoks */ }
}

function pyramid(cb) {
  setTimeout(() => {
    cb('sündmus');
    setTimeout(() => {
      cb('koht');
      setTimeout(() => cb('pilet'), 0);
    }, 0);
  }, 0);
}

threeQueues();
setTimeout(microBeforeMacro, 30);
setTimeout(() => delay(100, 250), 60);
setTimeout(() => pyramid(console.log), 350);
