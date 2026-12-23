// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// The docs are a static site served from taverly.dev/docs/. `npm run build` at the root builds the
// main site first, then writes these pages into its dist/docs folder, so the two deploy together.
export default defineConfig({
  site: 'https://taverly.dev',
  base: '/docs',
  outDir: '../dist/docs',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'Taverly Docs',
      description: 'How to set up and use Taverly, the desktop workspace for your coding agents.',
      logo: { src: './src/assets/taverly.png', alt: 'Taverly' },
      favicon: '/favicon.ico',
      head: [
        { tag: 'link', attrs: { rel: 'icon', href: '/icon-192.png', type: 'image/png', sizes: '192x192' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://taverly.dev/og-image.png?v=2' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
      ],
      customCss: ['./src/styles/taverly.css'],
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      sidebar: [
        { label: 'Start here', items: ['', 'availability', 'connect-harnesses'] },
        { label: 'Working in Taverly', items: ['threads', 'delegation', 'files', 'git-history', 'browser', 'terminal'] },
        { label: 'Control', items: ['permissions', 'usage', 'backups'] },
        { label: 'Reference', items: ['harnesses', 'mcp-tools', 'shortcuts'] },
      ],
      expressiveCode: {
        styleOverrides: {
          borderRadius: '0.5rem',
          borderColor: 'var(--tav-line)',
          codeBackground: 'var(--tav-inset)',
          frames: { frameBoxShadowCssValue: 'none' },
        },
      },
      lastUpdated: false,
      pagination: true,
    }),
  ],
});
