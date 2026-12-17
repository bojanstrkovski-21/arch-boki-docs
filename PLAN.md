# Project plan: mdBook-style docs site in Astro (from scratch)

Hand-off document for Claude Code. Read the whole file first, then work through the phases in order. Stop at each "Done when" and check it before moving on.

## 1. Goal

A static documentation site that feels like mdBook (chapter sidebar, prev/next, search, dark mode) but where the owner controls the look of every part:

- Any region can have its own colors and fonts (header, sidebar, content, code, hero, footer).
- Themes are swappable by changing one setting, and new themes are easy to add.
- Fonts can be added and assigned per region.
- The sidebar (collapse/expand, breadcrumbs, look and feel) and the hero/landing section are fully customizable.
- As simple and static as possible: plain HTML/CSS output, a few KB of vanilla JS, no UI framework, no server.
- Deploys to GitHub Pages.

## 2. Decisions already made

- **Generator:** Astro, static output only (`output: 'static'`). Do not add an SSR adapter.
- **From scratch:** do not use Starlight, and do not copy mdBook code or CSS. mdBook is MPL-2.0; writing our own code means no license obligations. mdBook is design inspiration only. Our own code can use any license (default MIT unless the owner says otherwise).
- **No UI framework:** `.astro` components, plain CSS, small vanilla TypeScript/JS. No React/Vue/Svelte, no Tailwind.
- **Theming:** CSS custom properties ("tokens"), one global set plus an optional per-region override for each region.
- **Search:** Pagefind, run after the build. Do not write our own search.
- **Syntax highlighting:** Astro's built-in Shiki at build time, with dual light/dark themes driven by CSS variables.
- **Content:** Markdown/MDX in a content collection. Sidebar order comes from a `SUMMARY.md`-style file, like mdBook.
- **Package manager:** pnpm (or npm if pnpm is a hassle). Node LTS.

Verify the current Astro major version and its content-collection API before coding. The API changed between Astro 4 and 5 (content layer, `src/content.config.ts`, loaders). Use the docs for whatever version is installed.

## 3. Repository layout

```
.
├── astro.config.mjs
├── package.json
├── PLAN.md                      <- this file
├── CLAUDE.md                    <- short conventions file for future sessions (create in phase 0)
├── public/
│   └── fonts/                   <- self-hosted .woff2 files
├── site.config.ts               <- site title, base path, active theme, nav source, footer links
├── src/
│   ├── content.config.ts        <- content collection definition
│   ├── content/
│   │   └── docs/
│   │       ├── SUMMARY.md       <- defines sidebar order and nesting
│   │       ├── index.md         <- hero/landing content
│   │       └── ...chapters.md
│   ├── layouts/
│   │   ├── BaseLayout.astro     <- <html>, head, theme init script, global CSS
│   │   ├── DocLayout.astro      <- sidebar + header + content + toc + prev/next
│   │   └── HomeLayout.astro     <- hero page
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Sidebar.astro
│   │   ├── SidebarItem.astro    <- recursive
│   │   ├── Breadcrumbs.astro
│   │   ├── PrevNext.astro
│   │   ├── PageToc.astro        <- "on this page" headings
│   │   ├── Hero.astro
│   │   ├── Footer.astro
│   │   ├── ThemeToggle.astro
│   │   └── Search.astro         <- Pagefind UI wrapper
│   ├── lib/
│   │   ├── summary.ts           <- parse SUMMARY.md into a tree
│   │   ├── nav.ts               <- flatten tree, prev/next, breadcrumb trail, active path
│   │   └── fonts.ts             <- turn font config into @font-face CSS
│   ├── styles/
│   │   ├── tokens.css           <- global tokens + defaults (light/dark)
│   │   ├── regions.css          <- each region reads its own token, falls back to the global one
│   │   ├── prose.css            <- typography for rendered markdown
│   │   └── layout.css           <- grid, responsive behaviour
│   ├── themes/
│   │   ├── default.css          <- [data-theme="default"] overrides
│   │   └── forest.css           <- example second theme
│   └── scripts/
│       ├── sidebar.ts           <- collapse/expand, persist state, scroll active item into view
│       └── theme.ts             <- theme + light/dark switching, persisted in localStorage
└── .github/workflows/deploy.yml <- GitHub Pages deploy
```

## 4. Theming system (core requirement)

### 4.1 Token naming

Global tokens live in `tokens.css`. Every region defines its own token that falls back to the global one, so overriding a single region never requires touching the others.

```css
:root {
  /* global */
  --color-bg: #ffffff;
  --color-text: #1f2328;
  --color-muted: #656d76;
  --color-accent: #3b82f6;
  --color-border: #d0d7de;

  --font-body: "Inter", system-ui, sans-serif;
  --font-heading: var(--font-body);
  --font-code: "JetBrains Mono", ui-monospace, monospace;
}
```

Per-region tokens, all optional, all with a fallback to the global value:

- `--header-bg --header-text --header-border --header-font`
- `--sidebar-bg --sidebar-text --sidebar-muted --sidebar-border --sidebar-font`
- `--sidebar-item-hover-bg --sidebar-item-active-bg --sidebar-item-active-text --sidebar-indent --sidebar-width`
- `--content-bg --content-text --content-font --content-max-width`
- `--heading-font --heading-color` (plus `--h1-size`, `--h2-size`, and so on)
- `--link-color --link-hover-color`
- `--code-bg --code-text --code-font --code-border` (inline code and blocks)
- `--hero-bg --hero-text --hero-font --hero-accent --hero-padding`
- `--footer-bg --footer-text --footer-font`
- `--radius --shadow --spacing-unit`

Regions use them like this: `background: var(--sidebar-bg, var(--color-bg));`

### 4.2 Themes

- A theme is a CSS file scoped to `[data-theme="name"]` that overrides tokens. Light and dark variants are scoped as `[data-theme="forest"][data-mode="dark"]`.
- `site.config.ts` sets the default theme and mode. The theme switcher stores the choice in `localStorage` and applies it before first paint, with a tiny inline script in `<head>` to avoid a flash.
- Deeper structural changes (a different sidebar layout, say) are done by editing the component, not by more tokens. Keep components small and independent so this stays easy.
- Ship two themes at first: `default` (light/dark) and `forest` (to prove that swapping works).

### 4.3 Fonts

- Self-host `.woff2` files in `public/fonts/`. No third-party font requests.
- `site.config.ts` declares fonts, and `lib/fonts.ts` generates the `@font-face` rules at build time:

```ts
fonts: [
  { family: "Inter", files: [{ path: "/fonts/Inter-Variable.woff2", weight: "100 900" }] },
  { family: "Fraunces", files: [{ path: "/fonts/Fraunces-Variable.woff2", weight: "100 900" }] },
  { family: "JetBrains Mono", files: [{ path: "/fonts/JetBrainsMono-Variable.woff2", weight: "100 800" }] },
]
```

- Use `font-display: swap`. Preload only the one or two fonts used above the fold.
- Any region picks its font through its `--*-font` token. Adding a font should be: drop in the file, add one config entry, set a token.

## 5. Content and navigation

### 5.1 SUMMARY.md format

Keep it close to mdBook so it is familiar:

```md
# Summary

[Introduction](index.md)

- [Getting started](getting-started.md)
  - [Install](getting-started/install.md)
  - [First project](getting-started/first-project.md)
- [Guide](guide/index.md)
  - [Configuration](guide/configuration.md)

---

- [Appendix](appendix.md)
```

`lib/summary.ts` parses this into a tree: `{ title, path, children[], isPartTitle?, isSeparator? }`. Support nesting by indentation, a "part title" (a plain heading above a group), and separators. Fail the build with a clear message on a broken link or a file that does not exist.

### 5.2 Derived navigation (`lib/nav.ts`)

- A flat, ordered list of pages, which gives prev/next.
- The ancestor trail for the current page, which gives breadcrumbs.
- The active path, so the sidebar can expand the right branches on load.

### 5.3 Frontmatter

```yaml
title: Page title          # required
description: ...           # optional, for meta tags
toc: true                  # optional, show "on this page"
layout: doc | home         # optional, default doc
```

## 6. Sidebar spec

- Rendered as nested `<ul>` at build time, so it works with no JS (everything expanded).
- With JS: each parent has a toggle button (a real `<button>` with `aria-expanded`). Parents of the active page start open. All others start collapsed. The open/closed state is remembered in `localStorage`.
- Active page is highlighted and scrolled into view. Sidebar scroll position survives navigation (restore it from `sessionStorage`).
- **Breadcrumbs** above the page title, built from the ancestor trail. Each crumb is a link, and the last one is plain text.
- Mobile: the sidebar becomes an off-canvas drawer opened from the header, with a focus trap, Escape to close, and a backdrop.
- Desktop: optional collapse of the whole sidebar and optional drag-to-resize width, both persisted. Treat the resize as a stretch goal.
- No "page headings inside the sidebar" behaviour like mdBook 0.5's `sidebar-header-nav`. Headings go in the separate `PageToc` on the right.
- Visuals (indent, chevrons, active marker, spacing) are all driven by the `--sidebar-*` tokens.

## 7. Hero / landing page

- `index.md` with `layout: home` renders `Hero.astro` followed by the page content.
- Hero content comes from frontmatter: `hero: { title, tagline, actions: [{ text, link, variant }], image? }`.
- All styling comes from the `--hero-*` tokens, plus a slot so the owner can drop in custom markup.
- The landing page has no sidebar by default, but it must be easy to turn on.

## 8. Other features

- **Prev/next** links at the bottom of each page.
- **"On this page"** table of contents from the page's h2/h3 headings, with scroll-spy (IntersectionObserver).
- **Search:** Pagefind, indexing only the content area (mark the main content with `data-pagefind-body`). UI is a small modal opened with `/` or `Ctrl+K`, styled with our tokens. Pagefind runs as a `postbuild` step: `pagefind --site dist`. In `astro dev` search will be unavailable unless a build has been run, and that's acceptable. Document it.
- **Code blocks:** Shiki dual themes, a copy button, optional filename/title, line highlighting. Lazy-load nothing heavy.
- **Callouts/admonitions** (note, tip, warning, danger) through a remark plugin or small MDX components.
- **Heading anchors**, external-link handling, responsive tables, image captions.
- **Dark/light/system** mode toggle that is accessible and persisted.
- **404 page**, a `sitemap`, and an RSS/robots file only if cheap.
- **Print stylesheet:** hide sidebar and header and expand content. Nice to have.

## 9. Constraints

- Static output only. Total JS budget: under about 15 KB gzipped, excluding Pagefind.
- Pages must be fully readable and navigable with JS disabled (except search and collapse behaviour).
- Accessibility: semantic landmarks (`header`, `nav`, `main`, `aside`), visible focus, keyboard-operable sidebar, a skip-to-content link, `prefers-reduced-motion` respected, and WCAG AA contrast in the default themes.
- No external requests at runtime (no CDNs, no analytics, no remote fonts).
- Must work under a base path (`https://user.github.io/repo/`). Every link and asset must go through a helper that prepends `import.meta.env.BASE_URL`. Never hard-code a leading `/`.
- Keep dependencies minimal and pinned. Prefer none over one.

## 10. Phases

Work through these in order. Commit after each one.

**Phase 0: Scaffold**
- `pnpm create astro` with the minimal template, TypeScript strict.
- Add `CLAUDE.md` with the key conventions from sections 2, 4 and 9, and the commands (dev, build, preview).
- Set `site` and `base` in `astro.config.mjs` from `site.config.ts`.
- Done when: `pnpm build` succeeds and an empty page renders.

**Phase 1: Content and navigation**
- Content collection, `SUMMARY.md` parser, `nav.ts` with unit tests (Vitest is fine, dev dependency only).
- Dynamic route that renders every page in `SUMMARY.md`.
- Seed the content with about 8 sample chapters (3 levels deep) so there is something to navigate.
- Done when: every sample page builds, prev/next order matches SUMMARY.md, and a broken link in SUMMARY.md fails the build with a helpful message.

**Phase 2: Layout and base styling**
- `BaseLayout`, `DocLayout`, `Header`, `Sidebar` (static, all expanded), `Footer`.
- `tokens.css`, `regions.css`, `prose.css`, `layout.css`.
- Done when: the site looks clean at desktop width, content max-width is controlled by a token, and it works with JS disabled.

**Phase 3: Theming**
- Theme switching, `default` and `forest` themes, light/dark/system mode, flash-free init script.
- Font pipeline (`fonts.ts`, `@font-face` generation) with at least two body fonts and one code font.
- Done when: switching theme changes the whole site, and assigning a different font to the sidebar only changes the sidebar. Document this procedure in `README.md` with a worked example.

**Phase 4: Sidebar behaviour**
- Collapse/expand with persisted state, active-branch auto-open, scroll restoration, breadcrumbs.
- Mobile drawer with focus handling.
- Done when: keyboard-only navigation works, the active item is always visible, and breadcrumbs match the sidebar on every page.

**Phase 5: Hero and home page**
- `Hero.astro`, `HomeLayout`, frontmatter-driven content, token styling.
- Done when: the hero can be fully restyled using only `--hero-*` tokens and one theme file.

**Phase 6: Page features**
- Page TOC with scroll-spy, prev/next, code blocks (copy button, dual themes), callouts, heading anchors.
- Done when: all sample content renders correctly in both light and dark.

**Phase 7: Search**
- Pagefind postbuild step and the search modal UI styled with tokens.
- Done when: `pnpm build && pnpm preview` returns results, `Ctrl+K` and `/` open search, and results link correctly under the base path.

**Phase 8: Polish and deploy**
- 404 page, sitemap, print styles, accessibility pass (check with axe or Lighthouse), JS size check.
- `.github/workflows/deploy.yml` using the official Astro GitHub Pages action, plus Pages set to "GitHub Actions" as the source.
- Done when: the site is live on GitHub Pages with working links, search and assets under the repo base path.

## 11. Open questions for the owner

Ask these early rather than guessing:

1. Site name, repo name and whether it will live at `user.github.io/repo/` or on a custom domain (this decides `base`).
2. Package manager preference (pnpm or npm).
3. License for the code (default MIT).
4. Which fonts to start with, and whether the owner has `.woff2` files or wants them fetched from Fontsource or Google Fonts' open-source files.
5. Visual direction for the first theme (reference sites, colors).
6. Whether MDX is wanted for embedding components in pages, or plain Markdown is enough.
7. Whether the landing page should have a sidebar.

## 12. Out of scope (for now)

Versioned docs, i18n, comments, a CMS, user accounts, analytics, SSR. Leave clean extension points, but don't build them.

## 13. Working agreements

- Small commits with clear messages, one phase per branch or one clear series of commits.
- Prefer plain CSS and small functions over abstractions. If a helper is used once, inline it.
- Do not add a dependency without saying why and what the no-dependency version would cost.
- After each phase, run `pnpm build` and check the output in `dist/` with JS disabled, to confirm the static-first goal still holds.
- Update `README.md` as features land. Theming and font instructions especially, since this is the part the owner will use most.
