# ArchBoki Docs: specification

Where this file and `PLAN.md` disagree, this file wins. `PLAN.md` is the original hand-off and stays unedited. Decisions below come from the owner (2026-12-17).

## Problem

Documentation for Arch/Boki projects needs a site that feels like mdBook (chapter sidebar, prev/next, search, light/dark) but where the owner controls the look of every region. The owner gets headaches from bright screens, so the default look must be dim and low-glare.

## Users

The owner (Bojan) writing docs in Markdown, and readers browsing them on desktop and mobile, with or without JavaScript.

## Decisions

| Topic | Decision |
|---|---|
| Name / repo | ArchBoki Docs / `arch-boki-docs`, GitHub user `bojanstrkovski-21` |
| Hosting | GitHub Pages, `site` = `https://bojanstrkovski-21.github.io`, `base` = `/arch-boki-docs/` |
| Generator | Astro, `output: 'static'`, no SSR adapter, no Starlight, no copied mdBook code |
| UI | `.astro` components, plain CSS, small vanilla TS. No React/Vue/Svelte, no Tailwind |
| Package manager | npm (Node LTS). Dependencies minimal and pinned |
| Content | Plain Markdown (no MDX). Callouts via a small hast plugin (`> [!NOTE]`); Astro 7 renders Markdown with Sätteri, whose plugins are mdast or hast, not remark or rehype |
| Sidebar order | `SUMMARY.md`-style file, mdBook format |
| Search | Pagefind after build, no custom search |
| Code highlighting | Astro's built-in Shiki, dual themes via CSS variables |
| License | MIT. mdBook (MPL-2.0) is design inspiration only |
| Default theme | `archboki` (dark). "System" is also offered |

## Themes

Two themes ship first. A theme is one CSS file scoped to `[data-theme="name"]`.

| Theme | Mode | Source |
|---|---|---|
| `arcadia` | light | Ef-Arcadia, Protesilaos Stavrou (ef-themes 2.3.0, GPL-3.0-or-later) |
| `archboki` | dark | archboki-dark from `~/.config/chadboki-qswm/themes/archboki-dark.h`, dimmed |

Credit "Ef-Arcadia by Protesilaos Stavrou" in the theme file header and `README.md`. Use only the colour values, copy no code, and re-check the upstream license before taking more than colours.

### `arcadia` (light, low glare)

| Token | Value |
|---|---|
| bg | `#d6e4d3` |
| bg-dim (header, sidebar) | `#ced7c8` |
| bg-alt (code, callouts) | `#c5c9c8` |
| bg-active | `#b0b7aa` |
| text | `#40314e` |
| text-muted | `#55525f` (darkened from `#646170` to pass AA on the dim backgrounds) |
| border | `#959a9f` |
| accents | red `#882000`, green `#206020`, blue `#113384`, magenta `#922e7f` (links), cyan `#125a7f`, yellow `#6b4500` |

### `archboki` (dark, dimmed)

Background family is unchanged from the source: `#1d283a`, dim `#141c2a`, alt/cursorline `#28334a`.

| Token | Source | Value |
|---|---|---|
| text | `#c9e79a` | `#afca8c` |
| text-muted | `#94a3b8` | `#909fb4` |
| orange | `#F78C6C` | `#d67d64` |
| pink | `#cc9fe9` | `#b28dcf` |
| yellow | `#bba900` | `#ae9f05` |
| green / cyan accent | `#09b2ad` / `#6DAEA8` | unchanged (link colour is the cyan accent) |
| red | `#FF5370` | `#fa526f` (dimmed only as far as AA allows; any further fails 4.5:1) |

The source `blue` `#32446a` has contrast 1.5 on the background. Use it for borders only, never for text or links.

Contrast must stay at 4.5:1 or better for text in both themes. Verify with a script or axe before locking any value.

## Fonts

All fonts are self-hosted `.woff2` in `public/fonts/`, with `font-display: swap`. No third-party requests.

| Role | Font | Source |
|---|---|---|
| Every h1 (page titles and the hero title) | Architects Daughter (single weight, OFL) | Google Fonts open-source files, fetched once |
| Body | Inter (variable) | installed at `/usr/share/fonts/inter/InterVariable.ttf`, convert to woff2 |
| Code | MesloLGS Nerd Font Mono | installed at `~/.local/share/fonts/Meslo/MesloLGSNerdFontMono-*.ttf`, convert to woff2 |

Copse is not used. mdBook's own fonts (Open Sans, Source Code Pro) are not used. Credit each font and its license in `README.md`. Add a font by dropping the file in, adding one config entry, and setting a token.

## Header (right side, in this order)

1. Search icon: opens the same modal as `/` and `Ctrl+K`.
2. GitHub icon: links to the docs repo.
3. Settings dropdown: theme (archboki dark, arcadia light, or System, which follows the OS), and body font (Inter or MesloLGS Nerd Font Mono). Each theme has a fixed mode, so there is no separate mode control. Choices persist in `localStorage` (`abd-theme`, `abd-font`) and apply before first paint. The control is hidden when JS is off.

## Required behaviour

Everything in `PLAN.md` sections 4 to 9 stands, with these overrides:

- Sidebar and hero: as `PLAN.md` sections 6 and 7. The landing page has no sidebar by default, switched on by one flag (frontmatter `sidebar: true` or a `site.config.ts` option).
- Fonts are user-selectable in the settings dropdown, not only config-time.
- Callouts use `> [!NOTE]`-style syntax through a small Sätteri hast plugin (`src/plugins/callouts.ts`).
- Every link and asset goes through the base-path helper. Never hard-code a leading `/`.

## Constraints

- JS under about 15 KB gzipped, excluding Pagefind.
- Pages readable and navigable with JS disabled (except search, collapse, and settings).
- WCAG 2.2 AA: landmarks, visible focus, keyboard sidebar, skip link, `prefers-reduced-motion`, AA contrast.
- No external requests at runtime. No CDN, analytics, or remote fonts.
- Static output only.

## Non-goals

Versioned docs, i18n, comments, CMS, accounts, analytics, SSR, MDX.

## Acceptance criteria

Per phase, see `ROADMAP.md`. Overall: `npm run build` succeeds, the site works under `/arch-boki-docs/` with JS disabled, search works after build, both themes pass AA, and the site is live on GitHub Pages.

## Unresolved questions

- Architects Daughter `.woff2`: confirm the exact upstream file and license text when fetching in Phase 3.
- Whether the sidebar flag is frontmatter, config, or both (decide in Phase 5).
