---
name: context-80-percent-compact
description: HARD RULE, all projects - at about 80% context, alarm the user to write memory, then have them run /compact
metadata:
  type: feedback
---

When the context window reaches about 80%, stop and alarm the user: say plainly that context is at 80%, that memory must be written now, and that `/compact` has to run after. Do this before continuing any other work.

Order: (1) tell the user it is time, (2) write the needed memory and project-doc updates (global facts in `~/.agents/memory/`, project state in the project doc and its `memory/` mirror), (3) ask the user to run `/compact`, since only the user can start it.

**Why:** the user set this on 2026-12-17 (arch-boki-docs) as one of the hard rules, strict to follow. A compact without saved memory loses decisions made in the session.

**How to apply:** treat it as binding in every project. There is no exact context meter, so estimate from the length of the session (large tool outputs, many files read) and alarm early rather than late. If unsure whether 80% is reached, warn anyway. Memory is written without asking ([[feedback_write_global_memory_automatically]]); the only ask is "please run /compact". See also [[feedback-session-workflow]].
