---
name: review-pr
description: Review a GitHub PR, draft terse inline comments, and post them only after the user approves. The code review itself is done by the review-changes skill; this skill adds the GitHub side (fetching the PR, anchoring to diff lines, skipping problems other reviewers already raised, posting). Use for /review-pr <pr>, "review this PR", "leave review comments on #123".
---

Review a GitHub PR: draft one terse comment per finding, show every draft, and post them as inline threads **only after explicit approval**.

The **gate** is the spine: nothing reaches the PR until the user approves the full set. Every step before it produces drafts; only step 6 writes to the PR.

## Needs

This skill reads other skills from this same repo:

- `review-changes` (core, at `core/engineering/review-changes/SKILL.md`): does the code review itself.
- `fetch-pr` (shared): pins the PR and gets its code.
- `fetch-pr-comments` (shared): gets the existing comments.
- `post-pr-comments` (shared): posts the approved drafts.
- `pr-comment-style` (shared): how the comments read.

Read each at `../<skill>/SKILL.md` (installed next to this skill), or else go up to this repo's `skills/` folder and read it at its layer path (`shared/<skill>/SKILL.md` for the shared ones). None of them can be started by the model, so read their files directly; don't start them through a skill tool. If a file is missing, stop and say which skill to install.

Speed matters: run independent commands in parallel and fetch each thing once. Nothing here depends on a particular agent, model or harness.

## Modes

Read the mode from the arguments:

- **Full** (default), `/review-pr <pr>`: steps 1–6. Review, show the gate, and post once the user approves.
- **Drafts only**, `/review-pr <pr> drafts-only [out=<path>]`: steps 1–4, then write the [drafts file](#drafts-file) to `out` (default: a new file in the system temp dir), print the `reviewed by` line and then its path, and stop. Never ask a question and never post. On a problem that would need a question (no PR found, bad ref), stop and say why. This mode is for a caller that runs the review in another agent or model and keeps the gate for itself.
- **Post**, `/review-pr post <drafts file>`: skip the review and run step 6 for the drafts marked `"approved": true` in the file. The caller owns the approval.

## Process

### 1. Get the PR

Take the PR the user names (URL, `owner/repo#123`, or a number in the current repo). With none named, use the current branch's PR; if `fetch-pr` finds none there, ask (in drafts-only mode, stop and say why).

Follow `fetch-pr` with `pr=<ref> mode=read`. It gives **SHA**, the clone **dir**, the **diff** file and the **Intent**. Every read and the final post use SHA, so a push mid-review can't shift line numbers.

If it made a temp clone (`temp_clone: true`), delete it when the run ends: after step 6, after writing the drafts file, or when the user aborts. Delete nothing else.

### 2. Review

Follow `review-changes` with these inputs:

```
diff=<diff file> dir=<clone> at=<SHA> intent="<Intent>" out=<findings.json in the temp dir>
```

Show the `reviewer` from `findings.json` at the top of the gate, and copy it into the drafts file.

The review is **blind**: don't look at the existing PR comments until step 4, so the findings stay independent.

### 3. Draft and anchor

Turn each finding in `findings.json` into one draft, following the review-comment format in `pr-comment-style`: `path:line: <severity> <problem>. <fix>.` Store the `body` without the `path:line:` prefix, since an inline thread already sits on that line; the gate shows the prefix from `path` and `line`.

GitHub only accepts an inline comment on a line inside the diff, and one bad line fails the whole review. So check every anchor against the diff:
- an added or context line → its new-file line number, `side: RIGHT`;
- a deleted line → its old-file line number, `side: LEFT`;
- a line outside every hunk → move it to the nearest hunk line in that file showing the same problem. If there isn't one (for example, a caller in an unchanged file breaks), or the finding has no path, it becomes a **summary** draft for the review body.

**Completion criterion:** every finding has exactly one draft, either inline on a line that's in the diff, or a summary.

### 4. Dedupe against existing comments

Now follow `fetch-pr-comments` with `pr=<pr> skip-author`. Keep resolved and outdated threads, and keep everyone else's comments, including bots and your own earlier ones: the PR author's replies aren't findings.

A draft matches when it raises the **same problem** as an existing comment:
- **Inline thread:** same `path`, line within ±3, and the same problem (your judgement).
- **Review body or conversation comment:** the same problem, judged by content alone.

A match suppresses the draft whatever the thread's state: open, resolved (someone already decided on it), or outdated (the author was told and still left the problem in).

A partial overlap counts as a match: the same problem with a different fix, a different severity, or different wording. A problem someone already raised never gets a new comment or an automatic reply. The author has seen it once, and a second comment is noise. Only the user can bring a matched draft back, at the gate.

**Completion criterion:** every draft is marked `new` or `omitted → <comment url>`.

Set each draft's `kind` for `post-pr-comments` now: a `new` draft is `inline`, or `summary` when it has no path. An `omitted` draft that matched an inline thread is a `reply`, with `reply_to` the thread's first comment id; one that matched a review body or a conversation comment becomes a new thread (`inline`, or `summary` with no path).

### 5. Gate: show all, get approval

In drafts-only mode, write the [drafts file](#drafts-file) instead and stop here.

Open with `reviewed by <reviewer>` as the first line, using the `reviewer` from `findings.json`. Then `What this change does:` from the review.

Then present every `new` draft as a numbered list grouped by file, in the `pr-comment-style` format. List summary drafts last, under **Review body**. Post **nothing** yet.

Below that, list the omitted drafts as `O1`, `O2`…, each with its draft and a link to the comment it matched. If every draft was omitted, say **No new findings.** above the list. If there were no findings at all, say `Looks good.` and add the review's line on what it checked.

End with the review's `Not checked:` line, if it has one.

Ask the user to approve, edit, or drop each comment or the whole set, and to `un-omit On` any omitted draft. An un-omitted draft becomes a reply on its matched inline thread, or a new thread if it matched a review body or a conversation comment. Wait for an explicit reply. If they edit, revise and show the list again. Don't go on to step 6 until they approve.

### 6. Post

Write the [drafts file](#drafts-file), with `approved` set from the gate, then follow `post-pr-comments` with `drafts=<file>`. It submits the review as a comment; pass `event=approve` or `event=request-changes` only if the user says so.

In post mode, follow `post-pr-comments` with the given drafts file as is.

Start the report with the `reviewed by` line from the drafts file's `reviewer`, then show the report from `post-pr-comments`. Delete the temp clone and temp files if you made them.

## Drafts file

The hand-off between drafts-only and post mode. It's the drafts file `post-pr-comments` takes (`pr`, `sha`, and drafts with `kind`, `body` and `approved`), plus this skill's own fields. It's JSON, so any caller can read it, show it, edit `body`, and set `approved`:

```json
{
  "pr": "https://github.com/owner/repo/pull/123",
  "sha": "<SHA>",
  "reviewer": "<provider>/<model> (<effort>)",
  "what_this_change_does": "Two sentences.",
  "not_checked": "One line, or null.",
  "drafts": [
    {"id": 1, "kind": "inline", "status": "new", "path": "src/auth.ts", "line": 42, "side": "RIGHT",
     "severity": "bug", "case": "unknown email → crash on .email",
     "body": "bug: user can be null after .find(). Add guard before .email.",
     "approved": false},
    {"id": 2, "kind": "summary", "status": "new", "path": null, "line": null, "side": null,
     "severity": "bug", "case": "...", "body": "Review-body finding.", "approved": false},
    {"id": "O1", "kind": "reply", "status": "omitted", "path": "src/db.ts", "line": 10, "side": "RIGHT",
     "severity": "risk", "case": "...", "body": "...",
     "matched_url": "<existing comment url>", "reply_to": 123456789, "approved": false}
  ]
}
```

`status` is `new` or `omitted`, set in step 4; `kind` is set there too. `reply_to` is the id of the matched thread's first comment, only on `reply` drafts. Every draft starts with `"approved": false`.
