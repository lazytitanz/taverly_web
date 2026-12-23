// Starts the site (Vite, port 5173) and the docs (Astro, port 4321) together. Open http://localhost:5173;
// its Docs link goes to http://localhost:4321/docs/ in development and to /docs/ once built.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

// The real app shown on the landing page. After changing live/ or Taverly itself, run npm run live.
if (!existsSync('public/live.html')) spawnSync(process.execPath, ['scripts/live.mjs'], { stdio: 'inherit' });

const run = (name, args) => {
  const child = spawn(process.execPath, args, { stdio: 'inherit' });
  child.on('exit', (code) => {
    console.log(`${name} stopped${code ? ` (exit ${code})` : ''}`);
    stop();
  });
  return child;
};

const children = [
  run('Site', ['node_modules/vite/bin/vite.js', ...process.argv.slice(2)]),
  run('Docs', ['node_modules/astro/bin/astro.mjs', 'dev', '--root', 'docs', '--port', '4321']),
];

function stop() {
  for (const child of children) if (child.exitCode === null) child.kill();
  process.exitCode = 0;
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
