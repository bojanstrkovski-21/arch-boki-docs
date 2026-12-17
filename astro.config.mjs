// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { siteConfig } from './site.config.ts';
import { callouts } from './src/plugins/callouts.ts';
import { anchors } from './src/plugins/anchors.ts';
import { externalLinks } from './src/plugins/external-links.ts';
import { codeMeta } from './src/plugins/code-meta.ts';
import { figures } from './src/plugins/figures.ts';

export default defineConfig({
  output: 'static',
  site: siteConfig.site,
  base: siteConfig.base,
  trailingSlash: 'always',
  markdown: {
    processor: satteri({ hastPlugins: [callouts, anchors, externalLinks, figures] }),
    /* Colours come from --astro-code-* variables set per theme in src/themes/*.css, so one Shiki pass serves every theme. */
    shikiConfig: { theme: 'css-variables', transformers: [codeMeta] },
  },
});
