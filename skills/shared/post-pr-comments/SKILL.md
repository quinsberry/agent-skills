---
name: post-pr-comments
description: Post the approved drafts from a drafts file to a pull request (or merge request) - new inline comments as one review, replies in existing threads, and conversation comments. Posts only drafts marked approved, never resolves threads. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Post approved drafts to a PR. The caller owns the approval: this skill posts every draft with `"approved": true` and nothing else, so it never asks.

## Inputs

- `drafts=<path>`: the [drafts file](#drafts-file). Required.
- `event=comment|approve|request-changes`: how the review is submitted. Default `comment`. Use another value only when the user said so.

## Drafts file

JSON. Callers may add their own fields to the file and to each draft; this skill ignores them.

```json
{
  "pr": "https://github.com/owner/repo/pull/123",
  "sha": "<commit the inline comments are anchored to>",
  "drafts": [
    {"id": 1, "kind": "inline", "path": "src/a.ts", "line": 42, "side": "RIGHT",
     "body": "bug: ...", "approved": true},
    {"id": 2, "kind": "summary", "body": "Review-body text.", "approved": true},
    {"id": 3, "kind": "reply", "reply_to": 123456789, "body": "...", "approved": true},
    {"id": 4, "kind": "comment", "quote": "text being answered, or null", "body": "...", "approved": true}
  ]
}
```

- `inline`: a new thread on a diff line. `side` is `RIGHT` for an added or context line (new-file line number) and `LEFT` for a deleted line (old-file line number). The line must be inside the diff, or the host rejects the whole review.
- `summary`: text for the review body. Several summaries are joined with blank lines.
- `reply`: a reply in an existing thread. `reply_to` is the id of the thread's **first** comment.
- `comment`: a new conversation comment. A `quote` is put above the body as a Markdown quote, to show which comment it answers.

`sha` is needed only when there are `inline` or `summary` drafts.

## Process

1. **Find the host** from `pr`. Read `references/<host>.md` from this skill's folder for the commands. If there's no reference file for the host, stop and say the host isn't supported yet.

   | Host | Reference |
   |---|---|
   | `github.com`, or a GitHub Enterprise host the `gh` CLI is signed in to | [`references/github.md`](references/github.md) |

2. **Check the file.** Every approved draft has the fields its `kind` needs. If any is missing, stop and name the drafts, before posting anything. If nothing is approved, say so and post nothing.
3. **Check the head.** If the PR's head has moved past `sha` and there are inline drafts, say so. Then post anyway: the comments land on `sha`.
4. **Post.**
   - The approved `inline` and `summary` drafts go out as **one** review at `sha`. Skip the review if it would have no comments and no body.
   - Then each `reply` and `comment`, one by one. If one fails, report it and go on with the rest.
   - Never resolve a thread. The reviewer does that.
5. **Report** the number of drafts posted, the review URL, the URL of each reply and comment, and any that failed with the host's error.
