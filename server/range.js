// Õppevariant ühe baidivahemiku jaoks.
function range(header, length) {
  if (!header) return {status:200, length};
  const error = {status:416, length};
  const parts = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!parts || !length) return error;
  let start = Number(parts[1]);
  let end = length - 1;
  if (!parts[1]) start = Math.max(0, length - Number(parts[2]));
  else if (parts[2]) end = Math.min(end, Number(parts[2]));
  if (start > end) return error;
  return {status:206, start, end, length};
}
module.exports = { range };
