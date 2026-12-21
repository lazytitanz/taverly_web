// Puts the server-rendered page into dist/index.html, then removes the temporary server bundle.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const server = resolve(root, 'dist-ssr');
const page = resolve(root, 'dist/index.html');

const { render } = await import(pathToFileURL(resolve(server, 'entry-server.js')).href);
const html = await readFile(page, 'utf8');
const slot = '<div id="root"></div>';
if (!html.includes(slot)) throw new Error(`dist/index.html has no ${slot}`);
await writeFile(page, html.replace(slot, `<div id="root">${render()}</div>`));
await rm(server, { recursive: true, force: true });
console.log('Pre-rendered dist/index.html');
