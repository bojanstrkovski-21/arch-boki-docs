---
name: reference-chris-titus-titstack
description: Chris Titus Tech titstack AI workflow and his mdBook use - findings from 2026-12-17
metadata:
  type: reference
---

`github.com/ChrisTitusTech/titstack`: AI workflow repo. Layout is AGENTS.md / SPEC.md / ROADMAP.md / TASKS.md plus `.agents/skills/` (ai-project-manager, pr-readiness, mdbook, quickshell, ...); lifecycle in `docs/WORKFLOW.md`. Already mirrored in `~/.agents/` (the local `mdbook` skill is a slightly newer copy of his).

His only mdBook project is `ChrisTitusTech/linux-book-publish`, compiled output of "The Linux Book" (thelinuxbook.com) with a catppuccin theme. Read-only and copyrighted, no redistribution: do not copy. `linutil` docs use Hugo, with a useful GitHub Pages deploy workflow (`.github/workflows/docs.yaml`) to borrow patterns from. About ten other repos were scanned by path and hold no mdBook files; GitHub code search needs auth, so contents were not searched.

**How to apply:** use as reference only; for the arch-boki-docs deploy workflow (Phase 8) look at linutil's docs.yaml. See [[project-arch-boki-docs]].
