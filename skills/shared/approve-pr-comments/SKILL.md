---
name: approve-pr-comments
description: Show every comment draft for a pull request (or merge request) to the user and record which ones they approve, edit or drop, including bringing back drafts marked as duplicates. Waits for an explicit approval and posts nothing. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

The approval gate before anything reaches a PR. Show every draft, let the user approve, edit or drop each one, and write their choices into the drafts file. Posts nothing: the caller posts the approved drafts.

## Inputs

- `drafts=<path>`: a JSON file with a `drafts` list. Required. Edited in place. A draft has `id`, `kind` (`inline`, `summary`, `reply` or `comment`), `body` and `approved`, and can carry:
  - `path`, `line`: where it sits;
  - `about`: what it answers, shown above the body (for example `alice on src/a.ts:12: asks for a null check`);
  - `status`: `new` or `omitted`. A draft with no `status` counts as `new`;
  - `matched_url`: the existing comment an `omitted` draft repeats.
- `header=<text>`: lines shown first.
- `footer=<text>`: lines shown last.
- `empty=<text>`: shown instead of the list when there are no drafts at all. Default: `No drafts.`

## Process

### 1. Show

Print `header`, then:

1. The `new` drafts as a numbered list, by their `id`, grouped by `path`. Show each as `path:line: <body>`, or the body alone without a line, with `about` above it when set. Drafts without a `path` come last: `summary` drafts under **Review body**, `comment` drafts under **Conversation**.
2. The `omitted` drafts, listed by their `id` (`O1`, `O2`…), each with its body and a link to `matched_url`. If every draft is omitted, say **No new findings.** above this list.

With no drafts at all, print `empty` instead of both lists.

Then print `footer`.

### 2. Ask

Ask the user to approve, edit or drop each draft or the whole set, and to `un-omit O<n>` any omitted one. Wait for an explicit answer. Post nothing.

- **Edit:** change the `body` as asked, then show the full list again and ask again.
- **Un-omit:** set its `status` to `new`. It goes out as its `kind` says: a reply in the matched thread, or a new thread.
- Approving the whole set approves the `new` drafts only. An `omitted` draft is approved only after it's un-omitted.
- Keep asking until the user approves a set, or stops.

With no drafts at all, show `empty` and don't ask.

### 3. Record

Set `"approved": true` on every draft the user approved, and false on the rest, and write the file back. Print one line: `<n> approved, <n> dropped`. If the user stopped without approving, say so: nothing is approved, and the caller posts nothing.
