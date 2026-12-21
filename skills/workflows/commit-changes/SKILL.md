---
name: commit-changes
description: Commit staged changes or, if none, the current task's files with a Conventional Commits message. Use for /commit-changes or requests like "commit this".
---

## Needs

Read `generate-commit-text` and `git-commit` directly at `../<skill>/SKILL.md` or from the repo's `skills/` folder at `core/engineering/generate-commit-text/SKILL.md` and `internal/git-commit/SKILL.md`. If missing, stop and name the skill to install.

## Process

1. Use the entire staged diff. If empty, check `git status --short -uall` and stage only task files with `git add -- <files>`. Stop if clean. Ask before staging ambiguous or mixed work.
2. Record HEAD and `git write-tree`. Verify the staged diff matches the intended changes. Follow `generate-commit-text`. If it suggests splitting, ask how to proceed.
3. Pass the message, HEAD and tree ID to `git-commit`. On mismatch, stop and ask before changing scope.

## Boundaries

Pass `push` only if explicitly requested.
