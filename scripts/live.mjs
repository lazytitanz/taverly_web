// Builds the real Taverly interface for the demonstrations on the landing page (see live/main.tsx) into
// public/live.html and public/assets/live/. Reads Taverly's source and never writes to it.
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
if (!existsSync(resolve(process.env.TAVERLY_DIR ?? resolve(root, '../Taverly'), 'packages/web/src'))) {
  // The rest of the site builds without it. A deploy refuses to go on (see scripts/deploy.mjs).
  console.warn("Skipping the live demonstrations: Taverly's source isn't next to this project. Set TAVERLY_DIR to its folder.");
  process.exit(0);
}
for (const old of ['public/live.html', 'public/assets/live']) rmSync(resolve(root, old), { recursive: true, force: true });
const { status } = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--config', 'live/vite.config.ts', ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
process.exit(status ?? 1);
