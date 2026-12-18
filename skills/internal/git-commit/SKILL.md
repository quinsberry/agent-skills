---
name: git-commit
description: Commit with a given message - the staged changes, or the given paths when nothing is staged - and push when asked. Never stages everything, amends, force-pushes, or skips hooks. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Make one commit with a message the caller already has. This skill doesn't write messages.

## Inputs

- `message=<text or file>`: the commit message. Required.
- `paths=<paths>`: files to stage when nothing is staged. Ignored when something is already staged: the staged changes are the commit.
- `push`: after committing, push the current branch to its upstream.

## Process

1. Run `git diff --cached --stat`.
   - If something is staged, commit that. If `paths` lists files that are changed but not staged, say they're left out.
   - If nothing is staged and `paths` was given, stage exactly those paths with `git add -- <paths>`. Never `git add -A` or `git add .`.
   - If nothing is staged and there are no `paths`, stop and say there's nothing to commit.
2. Commit with the message, passing a multi-line message through `-F <file>` or a heredoc. If a hook fails, show its output and stop. Never retry with `--no-verify`.
3. Show `git log --oneline -1`.
4. With `push`: run `git push`. If the branch has no upstream, push with `-u` to `origin` under the same name. If the push is rejected, show why and stop. Never force-push.

## Boundaries

Never amends, never force-pushes, never skips hooks, and pushes only with `push`, unless the caller says otherwise.
