import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const source = resolve(process.cwd(), 'node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs');
const target = resolve(process.cwd(), 'public/workers/maplibre-gl-worker.mjs');

if (existsSync(source)) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
}
