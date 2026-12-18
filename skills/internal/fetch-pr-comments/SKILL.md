---
name: fetch-pr-comments
description: Fetch every review comment on a pull request (or merge request), all pages, as one host-neutral JSON file - inline threads with their resolved and outdated state, review summaries, and conversation comments. Reads only. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Fetch all the feedback on a PR into one JSON shape that is the same for every host. Reads only: posts nothing, changes nothing.

## Inputs

- `pr=<ref>`: a PR URL, `owner/repo#123`, or a number in the current repo. Default: the PR for the current branch.
- `skip-resolved`: leave out resolved threads. Default: keep them.
- `skip-author`: leave out threads, reviews and comments started by the PR's author. Default: keep them.
- `out=<path>`: write the [result](#result) there. Default: a new file in the system temp dir.

## Process

1. **Find the host.** Take it from the PR URL, or else from `git remote get-url origin`. Read `references/<host>.md` from this skill's folder for the commands. If there's no reference file for the host, stop and say the host isn't supported yet.

   | Host | Reference |
   |---|---|
   | `github.com`, or a GitHub Enterprise host the `gh` CLI is signed in to | [`references/github.md`](references/github.md) |

2. **Fetch** the three kinds of feedback in parallel, every page of each. Never stop at the first page.
3. **Normalize** them into the [result](#result). Drop review summaries with an empty body. Apply `skip-resolved` and `skip-author`.
4. **Write** the file and print its path, with one line of counts: `<n> threads (<open> open, <outdated> outdated), <n> reviews, <n> conversation comments`.

## Result

```json
{
  "host": "github",
  "pr": "https://github.com/owner/repo/pull/123",
  "pr_author": "login",
  "threads": [
    {"id": "<host thread id>", "path": "src/a.ts", "line": 42, "original_line": 40,
     "side": "RIGHT", "resolved": false, "outdated": false, "truncated": false,
     "url": "<url of the first comment>",
     "comments": [{"id": 123456789, "author": "login", "body": "...", "url": "...", "created_at": "..."}]}
  ],
  "reviews": [{"id": 111, "author": "login", "state": "CHANGES_REQUESTED", "body": "...", "url": "..."}],
  "conversation": [{"id": 222, "author": "login", "body": "...", "url": "..."}]
}
```

- `line` is null for an outdated thread; `original_line` is where it was first left.
- `comments[0]` started the thread. A reply to the thread goes to `comments[0].id`.
- `truncated: true` means the host returned only part of a long thread. Say so when it's set.
