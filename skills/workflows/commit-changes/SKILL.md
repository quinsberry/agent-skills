---
name: commit-changes
description: >
    Commit the current changes with a Conventional Commits message written
    by the generate-commit-text skill. Commits what is staged; when nothing
    is staged, stages the files changed for the current task first. Use
    whenever the user asks to commit, e.g. /commit-changes, "commit this", "commit
    my changes", "make a commit".
---

Commit the user's changes with a message that matches the repo's conventions.

## Needs

The message is written by the **`generate-commit-text`** skill, and the commit is made by the **`git-commit`** skill, both from this same repo. Read each at `../<skill>/SKILL.md` (installed next to this skill), or else go up to this repo's `skills/` folder and read it there: `core/engineering/generate-commit-text/SKILL.md` and `internal/git-commit/SKILL.md`. Neither can be started by the model, so read their files directly; don't start them through a skill tool. If a file is missing, stop and say which skill to install.

## Process

1. Run `git diff --cached --stat`. If something is staged, that's the commit. If nothing is staged, pick the files changed for the current task as **paths**. If there are no changes at all, say so and stop. If it's unclear which changes belong to the task, list them and ask which to commit.
2. Follow `generate-commit-text`, with `paths=<paths>` when nothing is staged. If it says the changes are unrelated and should be split, stop and ask how to split them before committing.
3. Follow `git-commit` with `message=<the message>`, and `paths=<paths>` when nothing is staged.

## Boundaries

Never amends, pushes, or skips hooks (`--no-verify`) unless the user asks.
