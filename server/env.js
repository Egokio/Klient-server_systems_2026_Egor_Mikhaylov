import {readFile, writeFile, rename, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
export {versionRange} from './npm-semver.js';
export const HERE = path.dirname(fileURLToPath(import.meta.url));

export function envVars() {
  const result = {};
  for (const key of ['window','document','localStorage','process','Buffer','fetch','URL','JSON']) {
    try { result[key] = typeof globalThis[key]; }
    catch (error) { result[key] = error.name; }
  }
  return result;
}

export function processInfo() {
  return {node:process.version, platform:process.platform, pid:process.pid};
}
export async function readEvents(file = path.join(HERE,'events.json')) {
  return JSON.parse(await readFile(file,'utf8'));
}
export async function writeReport(file, text) {
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temp, text, {flag:'wx'});
    await rename(temp, file);
  } finally { await rm(temp, {force:true}); }
}
