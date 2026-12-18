---
name: pr-comment-style
description: How to write comments and replies on a pull request - terse review comments with a severity prefix, and short replies that say what was done. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

# PR comment style

Every comment costs the reader time. Say the location, the problem, and the fix, or what was done. No throat-clearing, no restating what the line does, no hedging, no thanks or apologies.

## Review comments

One line per finding:

`path:line: <severity> <problem>. <fix>.`

Severity prefix:
- `bug:` broken behavior that will cause an incident
- `risk:` works but is fragile (race, missing null check, swallowed error)
- `nit:` style, naming, micro-optimization; the author can ignore it
- `q:` a genuine question, not a suggestion

Keep exact line numbers, symbol names in backticks, a concrete fix, and the *why* when the fix isn't obvious. If unsure whether something is wrong, make it a `q:`.

Example: `auth.ts:42: bug: user can be null after .find(). Add guard before .email.`

An inline comment drops the `path:line:` prefix, since the thread already sits on that line.

## Replies to review comments

One or two sentences, in the thread of the comment they answer.

- **Changed:** say what changed and where, in a few words, and name the commit when it's pushed: `Added a null guard before .email in a1b2c3d.`
- **Partly changed:** say what was done and what wasn't, and why not.
- **Not changed:** give the reason with its evidence (a `path:line`, a test, a constraint). Not "I think it's fine".
- **Question:** answer it directly. If the answer belongs in the code, say where it was added.
- **Already done or outdated:** say where it's handled.

Never write a bare "Done" or "Fixed": the reviewer has to see what was done without opening the diff.

## Auto-clarity

For security findings (CVE-class) and architectural disagreements, drop terse mode. Write a full paragraph with the rationale, then go back to terse for the rest.
