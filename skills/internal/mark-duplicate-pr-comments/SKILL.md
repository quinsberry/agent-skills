---
name: mark-duplicate-pr-comments
description: Mark each comment draft that raises a problem someone already commented on in a pull request (or merge request), and link the comment it matches. Keeps every draft, so the user can still bring one back. Edits only the drafts file and posts nothing. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Compare comment drafts with the comments already on a PR, and mark each draft `new` or `omitted`. A problem someone already raised never gets a second comment: the author has seen it once, and another is noise. This skill keeps the omitted drafts in the file, so the caller can show them and let the user bring one back.

It edits only the drafts file: posts nothing, asks nothing.

## Inputs

- `drafts=<path>`: a JSON file with a `drafts` list. A draft has `id`, `kind` (`inline` or `summary`), `path`, `line` and `body`. Required. Edited in place.
- `comments=<path>`: the PR's existing comments, as JSON. Required. Pass only the comments that count: this skill matches against all of them.
  - `threads`: inline threads, each with `path`, `line` (null when outdated), `original_line`, `resolved`, `outdated`, `url`, and `comments` (each with `id` and `body`; the first one started the thread).
  - `reviews`: review summaries, each with `body` and `url`.
  - `conversation`: conversation comments, each with `body` and `url`.

## Process

### 1. Match

A draft matches when it raises the **same problem** as an existing comment:

- **Inline thread:** same `path`, line within ±3 of `line` (or of `original_line` when outdated), and the same problem, judged by reading both.
- **Review summary or conversation comment:** the same problem, judged by content alone.

A partial overlap counts as a match: the same problem with a different fix, a different severity, or different wording.

A match counts whatever the thread's state: open, resolved (someone already decided on it), or outdated (the author was told and still left the problem in).

### 2. Mark

For each draft, set:

- `status`: `new`, or `omitted` when it matched.
- `matched_url`: the URL of the matched comment, only when `omitted`.
- On a draft that matched an inline thread: `kind: reply` and `reply_to` the id of the thread's first comment. If the user brings it back, it goes out as a reply in that thread.
- A draft that matched a review summary or a conversation comment keeps its `kind`. If the user brings it back, it starts a new thread.

Leave every other field as it was, and `approved` false.

**Completion criterion:** every draft is marked `new` or `omitted`, and every `omitted` one has a `matched_url`.

### 3. Report

Write the file back and print one line: `<n> new, <n> omitted`.
