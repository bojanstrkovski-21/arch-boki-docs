# ArchBoki Docs

An mdBook-style documentation site built from scratch with [Astro](https://astro.build) (static output, no UI framework). Chapter sidebar, prev/next, breadcrumbs, light and dark themes, and per-region control of colours and fonts.

Live at `https://bojanstrkovski-21.github.io/arch-boki-docs/` once deployed (Phase 8).

## Commands

```bash
npm install
npm run dev       # dev server
npm run build     # static site into dist/
npm run preview   # serve dist/ under /arch-boki-docs/
npm run check     # type check
npm test          # unit tests
```

Use Node 22 or 24 LTS. Node 25 works but gets an engine warning from vitest.

## Writing content

Pages are Markdown files in `src/content/docs/`. Sidebar order and nesting come from `src/content/docs/SUMMARY.md`, in mdBook's format. A link to a file that does not exist fails the build with the line number.

### Page features

- **Table of contents:** built from h2 and h3, shown in a sticky right column at 80rem and wider, and as a collapsible "On this page" box under the title below that (native `<details>`, works without JS). Only shown when a page has 2 or more. `toc: false` in frontmatter hides it.
- **Callouts:** `> [!NOTE]`, `> [!TIP]`, `> [!WARNING]` or `> [!DANGER]` on the first line of a blockquote. Plugin: `src/plugins/callouts.ts`.
- **Heading anchors:** every h2 to h4 gets a `#` permalink. Plugin: `src/plugins/anchors.ts`, which also assigns the heading ids.
- **Code blocks:** highlighted at build time by Shiki. Colours come from `--astro-code-*` variables defined per theme in `src/themes/<id>.css`, so a new theme only sets those. A Copy button is added by JS.
- **Code block title and line highlighting:** ` ```ts title="site.config.ts" {2,4-6} `. Quoted title (shown in a bar above the block) and line numbers or ranges in braces; either may be used alone. Plugin: `src/plugins/code-meta.ts` (a Shiki transformer). Highlighted lines use `--code-highlight-bg` (default: the code background mixed toward the page background, which keeps syntax colours at 4.5:1) plus an accent bar.
- **External links:** links to other sites get `rel="noopener noreferrer"`, a small arrow and a hidden "(external link)" for screen readers. They open in the same tab. Plugin: `src/plugins/external-links.ts` (a link is external when its host differs from `site` in `site.config.ts`).
- **Image captions:** `![Alt text](./pic.png "Caption")` on its own line becomes a `<figure>` with a `<figcaption>`. Put the image next to the page and use a relative path, so Astro resolves it under the base path. Plugin: `src/plugins/figures.ts`.
- Astro 7 renders Markdown with Sätteri, so plugins are Sätteri mdast or hast plugins (`markdown.processor` in `astro.config.mjs`), not remark or rehype. After changing a plugin, delete `node_modules/.astro` once, because rendered Markdown is cached there.

### Search

`npm run build` runs Pagefind afterwards (`postbuild`: `pagefind --site dist`) and writes the index to `dist/pagefind/`. The search icon in the header, `/` and `Ctrl+K` open the same modal (a native `<dialog>`, so Escape, focus trap and focus return come from the browser). Arrow keys move through results, Enter opens the first one. Only the content area is indexed (`data-pagefind-body`); the inline TOC is excluded. Search is not available under `npm run dev` because the index only exists after a build: use `npm run build && npm run preview`. Colours: `--search-bg`, `--search-text`, `--search-hover-bg` (optional, fall back to global tokens). Pagefind's own script loads only when the modal is first opened.

### Other pages and print

`src/pages/404.astro` makes `dist/404.html` (GitHub Pages serves it for unknown paths). `src/pages/sitemap.xml.ts` writes `sitemap.xml` from the pages listed in `SUMMARY.md`. Printing hides the header, sidebar, TOC and footer, uses black on white, wraps code, and shows the address after external links.

### Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds with Node 24 (`withastro/action`, which runs `npm run build` and so the Pagefind step) and publishes with `actions/deploy-pages`. One-time setup on GitHub: repository **Settings > Pages > Source: GitHub Actions**. The workflow runs on every push to `main` (change the branch name in the file if yours differs) and can be started by hand from the Actions tab. If the repository is not named `arch-boki-docs`, change `base` (and `site`, `repoUrl`) in `site.config.ts`.

### Landing page

`src/content/docs/index.md` uses `layout: home` and a `hero` block in its frontmatter:

```yaml
layout: home
sidebar: true        # optional; default comes from homeSidebar in site.config.ts (false)
hero:
  title: ArchBoki Docs
  tagline: One line under the title.
  actions:
    - { text: Get started, link: getting-started/, variant: primary }   # or secondary
  image: { src: hero.png, alt: Description }                            # optional, file in public/
```

Links starting with a scheme (`https:`) are used as written; others go through the base path. The hero is styled only by `--hero-bg`, `--hero-text`, `--hero-font`, `--hero-accent`, `--hero-accent-text` (primary button text) and `--hero-padding`, so one theme file can restyle it. Markdown below the frontmatter renders under the hero.

## Themes

A theme is one CSS file in `src/themes/`, scoped to `[data-theme="<id>"]`, that sets the semantic colour tokens (`--color-bg`, `--color-text`, `--color-accent`, ...). Two ship:

| id | mode | source |
|---|---|---|
| `archboki` | dark (default) | archboki-dark from chadboki-qswm, dimmed for low glare |
| `arcadia` | light | Ef-Arcadia, see credits |

The settings dropdown in the header (right side) switches theme and font. The choice is saved in `localStorage` and applied by a small inline script in `<head>` before first paint, so there is no flash. "System" follows the OS colour scheme.

### Add a theme

1. Copy `src/themes/arcadia.css` to `src/themes/mytheme.css` and change the values and the `[data-theme]` selector.
2. Import it in `src/layouts/BaseLayout.astro` (next to the other two).
3. Add `{ id: 'mytheme', label: 'My theme', mode: 'dark' }` to `themes` in `site.config.ts`.
4. Check text contrast is at least 4.5:1 (3:1 for large text and control boundaries).

To change the default, set `defaultTheme` in `site.config.ts`.

## Fonts

Fonts are self-hosted `.woff2` files in `public/fonts/`. `site.config.ts` lists them and `src/lib/fonts.ts` generates the `@font-face` rules at build time (`font-display: swap`, no third-party requests).

| role | font |
|---|---|
| body | Inter (variable) |
| code | MesloLGS Nerd Font Mono |
| every page title (h1), the hero and the header site name (`--header-title-font`) | Architects Daughter (`--h1-font` overrides it for doc pages) |

### Add a font

1. Put the `.woff2` in `public/fonts/` (convert a TTF with `pyftsubset font.ttf --unicodes="U+0020-007E,U+00A0-00FF" --flavor=woff2 --output-file=font.woff2`).
2. Add an entry to `fonts` in `site.config.ts`: `{ family: 'My Font', files: [{ path: 'fonts/My-Font.woff2', weight: '400' }] }`.
3. Use it: set a region token, or add it to `fontChoices` to offer it in the dropdown.

### Give one region its own font (worked example)

Every region reads its own font token and falls back to the global one. To set the sidebar font only, add this to a theme file (or any CSS loaded after `regions.css`):

```css
[data-theme="archboki"] {
  --sidebar-font: "Architects Daughter", cursive;
}
```

Only the sidebar changes. The same pattern works for `--header-font`, `--content-font`, `--footer-font`, `--heading-font` and `--code-font`. Colours work the same way: `--sidebar-bg`, `--sidebar-text`, `--header-bg`, `--code-bg`, and so on (see `src/styles/regions.css`).

## Credits and licenses

This project is MIT licensed. mdBook is design inspiration only; no mdBook code or CSS is used.

- **Ef-Arcadia** colours by Protesilaos Stavrou, from [ef-themes](https://github.com/protesilaos/ef-themes) 2.3.0 (GPL-3.0-or-later). Only colour values are used, no code. Muted text is darkened for contrast.
- **archboki-dark** palette from the author's chadboki-qswm theme, dimmed.
- **Inter** by the Inter Project Authors, SIL Open Font License 1.1.
- **Architects Daughter** by Kimberly Geswein, SIL Open Font License 1.1.
- **MesloLGS Nerd Font Mono**: Meslo LG by André Berg (Apache-2.0), patched by Nerd Fonts.

Font license texts are in `public/fonts/licenses/`.
