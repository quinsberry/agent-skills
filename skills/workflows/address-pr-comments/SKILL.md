---
name: address-pr-comments
description: Address GitHub PR review comments one by one with an approval workflow. All work happens locally; replies are posted only after the user approves them. Use when the user asks to address, review, or handle PR comments or feedback, e.g. `/address-pr-comments <pr_url>`.
---

# Address PR Comments

Usage: `/address-pr-comments [pr_url]`

Work through every open review comment on a PR locally, one at a time, with the user's approval at each step. Nothing reaches the PR until every comment is handled, and the replies go out only after the user approves them.

## Needs

This skill only puts other skills from this same repo in order. It reads:

- core: `implement`, `generate-commit-text`, at `core/engineering/<skill>/SKILL.md`;
- internal: `fetch-pr`, `fetch-pr-comments`, `assess-comment`, `git-commit`, `approve-pr-comments`, `post-pr-comments`, `pr-comment-style`, at `internal/<skill>/SKILL.md`.

Read each at `../<skill>/SKILL.md` (installed next to this skill), or else go up to this repo's `skills/` folder and read it at the path above. None of them can be started by the model, so read their files directly; don't start them through a skill tool. If a file is missing, stop and say which skill to install.

The `fetch-pr`, `fetch-pr-comments`, `git-commit` and `post-pr-comments` skills never ask the user anything. When one stops with a reason, ask the user what to do, then go on.

## Process

### 1. Get the PR

Follow `fetch-pr` with `pr=<the user's PR, if given> mode=edit`. If it stops because there's no local clone, ask the user where it is and pass it as `dir`. Never clone without approval. If it stops on uncommitted changes or a diverged branch, ask.

### 2. Get the comments

Follow `fetch-pr-comments` with `pr=<pr> skip-resolved`.

Show a short numbered list of what will be addressed: author, location (mark outdated threads), and the gist. Review summaries and conversation comments count, one item each.

### 3. Address each comment, in order

Don't post, commit or push in this step, and don't skip ahead.

For each item:

1. Show the comment and its thread.
2. Follow `assess-comment` with `comment=<the item> dir=<dir> intent=<intent> notes=<decisions so far>`. Show its output.
3. If the action is `change`, follow `implement` with `plan=<its plan> allow-dirty`. Its gate is the user's approval for this comment.
   If the action is `reply-only`, ask the user to approve the reply-only answer.
   If the user disagrees with the verdict, talk it through and switch the action as they say.
4. Note what was done and the files changed, for the commit and the reply.

### 4. Commit and push

Show the full local diff. Follow `generate-commit-text` with `paths=<the files changed in step 3>`, and show the message. Ask: commit, or commit and push.

On approval, follow `git-commit` with `message=<the message> paths=<the same files>`, plus `push` if the user chose it.

### 5. Draft and post the replies

Write one reply per item from the notes, following `pr-comment-style`. Name the commit if it was pushed.

Write them to a drafts file in the system temp dir, in the format `post-pr-comments` takes: a thread → `kind: reply`, `reply_to` its first comment's id; a review summary or conversation comment → `kind: comment`, `quote` the text it answers. Give each draft an `about` (author, location and gist of the comment it answers). Every draft starts with `"approved": false`.

Follow `approve-pr-comments` with `drafts=<file>`, and `header=<a warning that the commit isn't pushed, so the replies describe code the reviewer can't see yet>` if it wasn't pushed. If the user approves nothing, stop. Then follow `post-pr-comments` with `drafts=<file>`, and show its report.
