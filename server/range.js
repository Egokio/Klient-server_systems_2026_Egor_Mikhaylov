// Parse a single byte range into the three states used by representation.js.
function range(header, length) {
  if (!header) return { kind: 'whole', length };
  const invalid = { kind: 'invalid', length };
  const parts = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!parts || (!parts[1] && !parts[2]) || length === 0) return invalid;
  const [first, last] = parts.slice(1);
  if (!first && Number(last) === 0) return invalid;
  const start = first ? Number(first) : Math.max(0, length - Number(last));
  const end = first && last ? Math.min(length - 1, Number(last)) : length - 1;
  if (start >= length || start > end) return invalid;
  return { kind: 'partial', length, start, end };
}
module.exports = { range };
