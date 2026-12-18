---
name: commit
description: >
    Commit the current changes with a Conventional Commits message written
    by the generate-commit-text skill. Commits what is staged; when nothing
    is staged, stages the files changed for the current task first. Use
    whenever the user asks to commit, e.g. /commit, "commit this", "commit
    my changes", "make a commit".
---

Commit the user's changes with a message that matches the repo's conventions.

The message is written by the **`generate-commit-text`** skill, from this same repo. Read it at `../generate-commit-text/SKILL.md` (installed next to this skill), or else go up to this repo's `skills/` folder and read `core/engineering/generate-commit-text/SKILL.md` there. It can only be started by the user, so read its file directly; don't start it through a skill tool. If the file is missing, stop and say to install `generate-commit-text`.

## Process

1. Run `git diff --cached --stat`. If nothing is staged, stage the files changed for the current task by path (never `git add -A` or `git add .`). If there are no changes at all, say so and stop. If it's unclear which changes belong to the task, list them and ask which to stage.
2. Write the message for the staged changes by following `generate-commit-text`. If it says the changes are unrelated and should be split, stop and ask how to split them before committing.
3. Run `git commit` with the message (pass multi-line messages via a heredoc or `-F`), then show the resulting `git log --oneline -1`. If a hook fails, show its output and stop; don't retry with `--no-verify`.

## Boundaries

Stages files only when nothing is staged. Never amends, pushes, or skips hooks (`--no-verify`) unless the user asks.
