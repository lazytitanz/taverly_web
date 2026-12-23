import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

/** The app's own source, which is only read. TAVERLY_DIR says where it is if it isn't next to this project. */
const taverly = resolve(process.env.TAVERLY_DIR ?? resolve(import.meta.dirname, '../../Taverly')).replaceAll('\\', '/');
const app = `${taverly}/packages/web/src`;
if (!existsSync(app)) throw new Error(`Taverly's source isn't at ${taverly}. Set TAVERLY_DIR to its folder.`);
const from = createRequire(`${taverly}/packages/web/package.json`);
const folder = (name: string) => from.resolve(`${name}/package.json`).replaceAll('\\', '/').replace(/\/package\.json$/, '');

/** Tailwind looks for classes in this folder, and the app's are in another one. */
const appClasses: Plugin = {
  name: 'app-classes',
  enforce: 'pre',
  transform: (code, id) => (id.replaceAll('\\', '/').split('?')[0] === `${app}/index.css` ? `${code}\n@source "${app}";\n` : undefined),
};

/** The app reads storage and connects as it loads, so it must wait for the sandbox and the stand-in server. */
const appWaits: Plugin = {
  name: 'app-waits',
  generateBundle(_, bundle) {
    const seen = new Set<string>();
    const visit = (file: string) => {
      const chunk = bundle[file];
      if (seen.has(file) || chunk?.type !== 'chunk') return;
      seen.add(file);
      const early = chunk.moduleIds.find((id) => id.replaceAll('\\', '/').startsWith(app));
      if (early) this.error(`${early} would load before the demonstration's stand-in server is ready.`);
      chunk.imports.forEach(visit);
    };
    for (const item of Object.values(bundle)) if (item.type === 'chunk' && item.isEntry) visit(item.fileName);
  },
};

export default defineConfig({
  root: import.meta.dirname,
  publicDir: false,
  plugins: [appClasses, appWaits, react(), tailwindcss()],
  define: { 'import.meta.env.TAVERLY_PERF_PROFILE': '""' },
  resolve: {
    alias: [
      { find: '@app', replacement: app },
      { find: '@taverly/shared', replacement: `${taverly}/packages/shared/src/index.ts` },
      // One copy of React, the app's.
      { find: /^react(?=\/|$)/, replacement: folder('react') },
      { find: /^react-dom(?=\/|$)/, replacement: folder('react-dom') },
    ],
  },
  build: {
    target: 'es2022',
    outDir: resolve(import.meta.dirname, '../public'),
    // The rest of public/ belongs to the site. scripts/live.mjs clears what this leaves.
    emptyOutDir: false,
    copyPublicDir: false,
    // Under /assets/, whose files browsers keep for a year.
    assetsDir: 'assets/live',
    chunkSizeWarningLimit: 4000,
    rolldownOptions: {
      input: resolve(import.meta.dirname, 'live.html'),
      output: {
        // Left alone, opening a demonstration fetches about a hundred small files, and the server blocks an address
        // that asks for 500 in half a minute. Several people can share one address.
        codeSplitting: {
          groups: [
            // The entry needs this before the app may load, so it can't share the app's file.
            { name: 'load', test: /vite[\\/]preload-helper/, priority: 1 },
            { name: 'lib', test: /node_modules[\\/](react|react-dom|scheduler|lucide-react)[\\/]/ },
            { name: 'app', test: /packages[\\/](web|shared)[\\/]src[\\/].*\.tsx?$/, minShareCount: 2 },
          ],
        },
      },
    },
  },
});
