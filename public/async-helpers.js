export function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
export async function delayedValue(value, ms) {
  await wait(ms);
  return value;
}
export async function delayedError(message, ms) {
  await wait(ms);
  throw new Error(message);
}
