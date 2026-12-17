---
title: Configuration
---

Settings live in `site.config.ts`.

## Site settings

The title, repository URL and base path are set once.

```ts title="site.config.ts" {2,4-5}
export const siteConfig = {
  title: 'ArchBoki Docs',
  base: '/arch-boki-docs/',
  homeSidebar: false,
};
```

> [!NOTE]
> The `base` value must match the repository name on GitHub Pages, with slashes on both sides.

## Callouts

> [!TIP]
> Put `> [!TIP]` on the first line of a quote to make a callout. Kinds: note, tip, warning, danger.

> [!WARNING]
> Changing `base` breaks every link until you rebuild.

> [!DANGER]
> Never put tokens or passwords in `site.config.ts`. It is published with the site.

### Shell commands

```bash
npm install
npm run build   # writes dist/
npm run preview
```

### A normal quote

> This one has no marker, so it stays an ordinary blockquote with a [link](https://astro.build).

## Images and links

An image with a title becomes a figure, and the title is the caption:

![Sidebar on the left, content on the right](./layout-diagram.svg "The page layout: sidebar and content")

Links to other sites get an arrow and open in the same tab, like [Astro](https://astro.build). Links within the site, like [Getting started](../../getting-started/install/), stay plain.
