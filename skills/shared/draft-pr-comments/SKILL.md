---
name: draft-pr-comments
description: Turn code review findings into comment drafts for a pull request (or merge request), each placed on a line that is inside the PR's diff, or made a review-body summary when it can't be. Writes a drafts file and posts nothing. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Turn review findings into one comment draft each, placed where the host will accept it. Writes the drafts file and nothing else: posts nothing, asks nothing.

## Inputs

- `findings=<path>`: a JSON file with a `findings` list. Each finding has `path`, `line`, `side`, `severity`, `case`, `problem` and `fix`; a finding about the change as a whole has `path` and `line` set to null. Other top-level fields (a reviewer, a summary) are allowed. Required.
- `diff=<path>`: the PR's unified diff. Required.
- `pr=<url>` and `sha=<commit>`: the PR, and the commit the diff and the line numbers belong to. Required.
- `style=<path or text>`: a guide for how comment bodies read. Follow it. Without one, a body is `<severity>: <problem>. <fix>.`
- `out=<path>`: where to write the [drafts file](#drafts-file). Default: a new file in the system temp dir.

## Process

### 1. Write the bodies

One draft per finding. The body says the problem and the fix. Leave out a `path:line:` prefix: an inline comment already sits on its line.

### 2. Place each draft

Hosts only accept an inline comment on a line inside the diff, and one bad line fails the whole review. So check every `path` and `line` against the diff's hunks:

- an added or context line → its new-file line number, `side: RIGHT`;
- a deleted line → its old-file line number, `side: LEFT`;
- a line outside every hunk → move it to the nearest hunk line in that file that shows the same problem. If there isn't one (for example, a caller in an unchanged file breaks), or the finding has no `path`, the draft becomes a `summary` for the review body, with `path`, `line` and `side` set to null. Name the file and line in the body when the finding had one.

**Completion criterion:** every finding has exactly one draft, either `inline` on a line that's in the diff, or `summary`.

### 3. Write the file

Write the [drafts file](#drafts-file) and print its path with one line of counts: `<n> drafts (<inline> inline, <summary> summary)`.

## Drafts file

```json
{
  "pr": "https://github.com/owner/repo/pull/123",
  "sha": "<SHA>",
  "reviewer": "copied from the findings file, like every other top-level field",
  "drafts": [
    {"id": 1, "kind": "inline", "path": "src/auth.ts", "line": 42, "side": "RIGHT",
     "severity": "bug", "case": "unknown email → crash on .email",
     "body": "bug: user can be null after .find(). Add guard before .email.",
     "approved": false},
    {"id": 2, "kind": "summary", "path": null, "line": null, "side": null,
     "severity": "risk", "case": "...", "body": "...", "approved": false}
  ]
}
```

Copy every top-level field of the findings file except `findings` as is. Number the drafts from 1 in the findings' order. Every draft starts with `"approved": false`.
