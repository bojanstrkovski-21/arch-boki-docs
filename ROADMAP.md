# ArchBoki Docs: roadmap

Work one phase at a time, in order. Stop at each exit criterion and check it before moving on. Details are in `PLAN.md` section 10 and `SPEC.md`. After every phase: `npm run build`, then inspect `dist/` with JS disabled.

| Phase | Outcome | Exit criteria |
|---|---|---|
| 0 Scaffold | Astro minimal template, TypeScript strict, `site.config.ts`, `astro.config.mjs` reading it, `CLAUDE.md` | `npm run build` succeeds and an empty page renders under the base path |
| 1 Content and nav | Content collection, `SUMMARY.md` parser, `nav.ts` with Vitest unit tests, dynamic route, about 8 sample chapters 3 levels deep | Every sample page builds, prev/next matches `SUMMARY.md`, a broken link fails the build with a clear message |
| 2 Layout and base styling | `BaseLayout`, `DocLayout`, `Header`, static `Sidebar`, `Footer`, `tokens.css`, `regions.css`, `prose.css`, `layout.css` | Clean at desktop width, content max-width set by a token, works with JS disabled |
| 3 Theming | Theme and mode switching, `arcadia` and `archboki`, flash-free init script, font pipeline, settings dropdown (theme, mode, font), self-hosted fonts | Switching theme changes the whole site, giving the sidebar a different font changes only the sidebar, procedure documented in `README.md`, AA contrast verified |
| 4 Sidebar behaviour | Collapse/expand with persisted state, active-branch auto-open, scroll restoration, breadcrumbs, mobile drawer | Keyboard-only navigation works, active item always visible, breadcrumbs match the sidebar |
| 5 Hero and home | `Hero.astro`, `HomeLayout`, frontmatter content, optional sidebar flag, Architects Daughter title | Hero fully restyled with `--hero-*` tokens and one theme file only |
| 6 Page features | Page TOC with scroll-spy, prev/next, code blocks (copy button, dual themes), callouts, heading anchors | All sample content correct in both themes |
| 7 Search | Pagefind postbuild, search modal, header search icon, `/` and `Ctrl+K` | `npm run build && npm run preview` returns results, results link correctly under the base path |
| 8 Polish and deploy | Code block extras (filename title and line highlighting, from the fence meta, left over from Phase 6), 404, sitemap, print styles, accessibility pass (axe or Lighthouse), JS size check, `.github/workflows/deploy.yml` | Code block title and highlighted lines render correctly in both themes with AA contrast. Live on GitHub Pages with working links, search, and assets under `/arch-boki-docs/` |

## Risks

- Dimmed palettes can fail WCAG AA. Measure contrast before locking colours.
- Base path breaks links and assets. Test every phase under `/arch-boki-docs/`.
- JS budget. Check size at the end of Phases 4, 6, 7.
- Astro APIs change between majors. Check the installed version's docs before coding.
