// Õppenäide täpsete kolmeosaliste versioonide jaoks.
function parts(value) {
  const row = /^(\d+)\.(\d+)\.(\d+)$/.exec(value);
  if (!row) throw new RangeError('Vigane versioon');
  return row.slice(1).map(Number);
}
function compare(a,b) {
  for(let i=0; i<3; i++) {
    if(a[i] !== b[i]) return a[i]-b[i];
  }
  return 0;
}
export function versionRange(spec, value) {
  const prefix = ['^','~'].includes(spec[0]) ? spec[0] : '';
  const lower = prefix ? spec.slice(1) : spec;
  const [major, minor, patch] = parts(lower);
  let upper;
  if (prefix === '~') upper = [major,minor+1,0];
  if (prefix === '^') {
    upper = major > 0 ? [major+1,0,0] : minor > 0 ? [0,minor+1,0] : [0,0,patch+1];
  }
  if (value === undefined) return upper ? '>=' + lower + ' <' + upper.join('.') : '=' + lower;
  const actual = parts(value);
  const from = compare(actual,[major,minor,patch]);
  return upper ? from >= 0 && compare(actual,upper) < 0 : from === 0;
}
