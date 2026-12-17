# Project instructions

## Purpose

ArchBoki Docs: an mdBook-style static documentation site built from scratch with Astro. Owner controls colours and fonts per region. Deployed to GitHub Pages at `https://bojanstrkovski-21.github.io/arch-boki-docs/`. MIT licensed.

## Read first

- `SPEC.md` for requirements and decisions. It overrides `PLAN.md` where they differ.
- `ROADMAP.md` for phase order and exit criteria.
- `TASKS.md` for the current work.
- `PLAN.md` for the original detail (token names, layout, sidebar spec). Do not edit it.

## Architecture

Astro static output. Source in `src/`: `layouts/`, `components/`, `lib/` (summary parser, nav, fonts), `styles/` (tokens, regions, prose, layout), `themes/`, `scripts/`, `content/docs/` (Markdown plus `SUMMARY.md`). Settings in `site.config.ts`. Fonts in `public/fonts/`. Generated output (`dist/`, `.astro/`) is never edited.

## Conventions

- No UI framework, no Tailwind, no MDX. `.astro` components, plain CSS, small vanilla TS.
- Theming through CSS custom properties. Each region reads its own token with fallback to the global one.
- All links and assets go through the base-path helper using `import.meta.env.BASE_URL`. Never hard-code a leading `/`.
- No external requests at runtime. Fonts are self-hosted.
- Pages must work with JS disabled. JS budget about 15 KB gzipped excluding Pagefind.
- Add a dependency only after saying why and what the no-dependency version costs. Pin versions.
- Credit third-party palettes and fonts by name in file headers and `README.md`.
- Verify the installed Astro version and docs before using an Astro API.

## Working boundaries

- Confirm first for new files and anything outside the current phase. Once a plan is approved, run it through.
- No git commands unless the owner asks. The owner runs all pushes. Never commit secrets.
- Do not delete or reformat unrelated files.
- Never edit `PLAN.md`.

## Commands

```bash
npm install
npm run dev        # dev server (search unavailable until a build has run)
npm run build      # astro build, then pagefind (from Phase 7)
npm run preview    # serve dist/ under the base path
npm run check      # astro check (type check)
npm test           # Vitest (from Phase 1)
```

## Validation

- Run focused checks while working, the full gate before reporting a phase done: `npm run check`, tests, `npm run build`.
- Inspect `dist/` with JS disabled.
- For visible changes, screenshot with Playwright and system Chromium at mobile and desktop widths in both themes (`frontend-testing` skill).
- Check contrast numerically for any colour change. Text needs 4.5:1.
- Report skipped checks plainly.

## Session rules

- At about 80% context, stop, tell the owner, write memory and project docs, then ask the owner to run `/compact`. This is a hard rule.
- Say "end session" before closing so the docs reflect where work stopped.

## Skills to use

`astro-development`, `web-design`, `web-accessibility`, `frontend-testing`, `ai-project-manager`, `pr-readiness` (when preparing a PR).
