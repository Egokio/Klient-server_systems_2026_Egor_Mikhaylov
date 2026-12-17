// Õppeversioon C03 näidete järgi.
export function scopeDemo(n) {
  const a = [], b = [];
  for (var i = 0; i < n; i++) {
    let j = i;
    a.push(() => i);
    b.push(() => j);
  }
  return { var_: a.map(f => f()), let_: b.map(f => f()) };
}

export function hoisting() {
  const var_before = typeof x;
  var x = 1;
  try {
    return y;
    let y = 2;
  } catch (error) {
    return { var_before, let_before: error.name };
  }
}

export function comparisons() {
  return [0 == '', 0 === '', '6' == 6, '6' === 6, null == undefined,
    null === undefined, NaN === NaN];
}

export function prototypeChain() {
  class Pilet { omanik() { return this; } }
  const p = new Pilet();
  const f = p.omanik;
  return [Object.getPrototypeOf(p) === Pilet.prototype,
    Object.getPrototypeOf(Pilet.prototype) === Object.prototype,
    Object.getPrototypeOf(Object.prototype), typeof Pilet,
    p.omanik() === p, typeof f()];
}
