---
name: reference-boki-push-scripts
description: Owner's push.sh and set-git-cred.sh templates in ~/Projects/boki-webapps, copied into each new project; Claude never runs them
metadata:
  type: reference
---

`~/Projects/boki-webapps/push.sh` (pull, `git add --all`, asks for a commit message, commits, pushes the current branch) and `set-git-cred.sh` (sets global git identity and the `origin` remote from a `project=` variable) are the owner's templates. For a new project: copy both, set `project=<repo name>`, and the remote is `git@github.com:bojanstrkovski-21/<repo>.git`. For arch-boki-docs the copy also adds `origin` when missing (the original only did `set-url`, which fails on a fresh `git init`).

**Why:** the owner pushes everything themselves with these scripts; Claude must not run git mutations or the scripts (set-git-cred.sh needs sudo and edits global git config).

**How to apply:** when asked to set up git for a project, `git init -b main` (only on explicit request), copy and edit the scripts, then tell the owner when to run `./set-git-cred.sh` and `./push.sh`. Warn that `set-git-cred.sh` holds the owner's email and gets published in a public repo. See [[feedback-git-security-discipline]], [[project-arch-boki-docs]].
