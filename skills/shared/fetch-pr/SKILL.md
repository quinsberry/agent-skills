---
name: fetch-pr
description: Pin a pull request (or merge request) at its head commit and get its code, either to read it or to edit it on its head branch. Returns the PR's metadata, a diff file, the folder with its code, and a one-line intent. Asks nothing and posts nothing. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Pin a PR at one commit and get its code. "PR" means a GitHub pull request or a GitLab merge request alike.

This skill never asks the user anything. When it can't go on (no PR found, no local clone, a dirty tree), it stops and says why, so the caller decides what to ask.

## Inputs

All optional.

- `pr=<ref>`: a PR URL, `owner/repo#123`, or a number in the current repo. Default: the PR for the current branch.
- `mode=read|edit`. Default `read`.
  - `read`: the code at the head commit, without touching the user's working tree. Clones into a temp folder when there is no local clone.
  - `edit`: the PR's head branch checked out in a local clone, ready for changes. Never clones.
- `dir=<path>`: the local clone to use. Default: the current folder, if it's a clone of the PR's repo.
- `out=<path>`: also write the [result](#result) there as JSON.

## Process

### 1. Find the host

Take the host from the PR URL, or else from `git remote get-url origin`. Read `references/<host>.md` from this skill's folder for the commands of every step below. If there is no reference file for the host, stop and say the host isn't supported yet.

| Host | Reference |
|---|---|
| `github.com`, or a GitHub Enterprise host the `gh` CLI is signed in to | [`references/github.md`](references/github.md) |

### 2. Pin the PR

In parallel, get the PR's metadata and its diff, and save the diff to a file in the system temp dir. Pin the head commit as **SHA**: every later read uses it, so a push in the meantime can't shift line numbers.

Stop on a bad ref, a closed or merged PR in `edit` mode, or an empty diff.

### 3. Get the code

- **`read` mode.** With a local clone, fetch the PR's head into it and confirm the fetched commit equals SHA. Don't check anything out. With none, make a shallow clone in the system temp dir at SHA, and set `temp_clone: true`: the caller deletes it when it's done.
- **`edit` mode.** Needs a local clone (`dir`, or the current folder). With none, stop and say to pass `dir=`. If `git status --porcelain` shows changes, stop: checking out would mix them with the PR. Check out the PR's head branch and bring it up to date. If the local branch has diverged from the remote, or has commits the remote doesn't, stop and say so. Then confirm `HEAD` equals SHA.

### 4. Write the intent

Write **Intent** in one or two sentences, from the title, the body and any linked issue (read the issue when the body is thin).

## Result

Print it, and write it to `out` if given:

```json
{
  "host": "github",
  "pr": "https://github.com/owner/repo/pull/123",
  "repo": "owner/repo",
  "number": 123,
  "title": "...",
  "author": "login",
  "sha": "<head commit>",
  "base": "main",
  "head": "feature-branch",
  "mode": "read",
  "dir": "<folder with the code>",
  "temp_clone": false,
  "diff": "<path to the diff file>",
  "intent": "One or two sentences."
}
```

In `read` mode, read the code at SHA (`git -C <dir> show <sha>:<path>`), not from the working tree.

## Cleanup

When the caller is done with the PR (finished, stopped, or aborted by the user), it deletes the `diff` file, and the `dir` too, but only when `temp_clone` is true. Delete nothing else: never a local clone.
