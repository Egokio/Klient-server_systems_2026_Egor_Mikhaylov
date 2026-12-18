// Õppenäide täpsete kolmeosaliste versioonide jaoks.
export function versionRange(spec) {
  const match = /^([~^]?)(\d+)\.(\d+)\.(\d+)$/.exec(spec);
  if (!match) throw new RangeError('Vigane versioon');
  const [major, minor, patch] = match.slice(2).map(Number);
  if (!match[1]) return '=' + spec;
  let end = '0.0.' + (patch + 1);
  if (match[1] === '^' && major > 0) end = (major + 1) + '.0.0';
  else if (minor > 0 || match[1] === '~') end = major + '.' + (minor + 1) + '.0';
  return '>=' + spec.slice(1) + ' <' + end;
}
