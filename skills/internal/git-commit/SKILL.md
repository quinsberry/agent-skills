---
name: git-commit
description: Commit staged changes with a supplied message and push only when requested. Read by other skills.
disable-model-invocation: true
user-invocable: false
---

## Process

1. Require `message=<text or file>` and the caller's recorded HEAD and tree ID. Stop if `git diff --cached` is empty, HEAD changed or `git write-tree` differs. Never stage files.
2. Commit with the message, passing a multi-line message through `-F <file>` or a heredoc. If a hook fails, show its output and stop. Never retry with `--no-verify`.
3. Show `git log --oneline -1`. If `git rev-parse 'HEAD^{tree}'` differs from the supplied tree ID, report the local mismatch and stop before pushing.
4. With `push`: run `git push`. If the branch has no upstream, push with `-u` to `origin` under the same name. If the push is rejected, show why and stop. Never force-push.

Never amend.
