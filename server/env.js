import {readFile, writeFile, rename, rm} from 'node:fs/promises';
import {availableParallelism} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
export {versionRange} from './npm-semver.js';
export const HERE = path.dirname(fileURLToPath(import.meta.url));

export function envVars() {
  const hasWindow = typeof window !== 'undefined';
  return {
    browserOnly:{document:typeof document !== 'undefined', window:hasWindow,
      localStorage:hasWindow && typeof window.localStorage !== 'undefined'},
    nodeOnly:{process:typeof process !== 'undefined', Buffer:typeof Buffer !== 'undefined',
      __dirname_in_module:typeof __dirname !== 'undefined'},
    inBoth:{fetch:typeof fetch === 'function', URL:typeof URL === 'function', JSON:typeof JSON !== 'undefined'}
  };
}

export function processInfo() {
  return {node:process.version, platform:process.platform, pid:process.pid,
    cores:availableParallelism(), mem_mb:process.memoryUsage().rss / 1024 / 1024};
}
export async function readEvents(file = path.join(HERE,'events.json')) {
  return JSON.parse(await readFile(file,'utf8'));
}
export async function writeReport(file, rows) {
  const cell = value => {
    const s = String(value ?? '');
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;
  };
  const text = typeof rows === 'string' ? rows : [
    'id,name,sold,seats', ...rows.map(row => [row.id,row.name,row.sold,row.seats].map(cell).join(','))
  ].join('\n');
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temp, text, {flag:'wx'});
    await rename(temp, file);
  } finally { await rm(temp, {force:true}); }
  return text.length;
}
