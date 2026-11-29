// Reads the data files for the tests (the page fetches the same files over HTTP).
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));

export function deviceFiles() {
  return readdirSync(join(root, 'devices'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => [f, read(join('devices', f))]);
}

export function loadDevices() {
  return Object.fromEntries(deviceFiles().map(([, d]) => [d.id, d]));
}

export const loadSources = () => read('sources.json');
export const loadDesk = () => read('desks/default.json');
