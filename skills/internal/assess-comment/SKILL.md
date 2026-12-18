---
name: assess-comment
description: Judge one review comment against the code - agree, partly agree, or disagree, with the evidence - and propose what to do about it - a code change with a plan, or a reply only. Changes no code and posts nothing. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

Weigh one review comment like the author who has to live with the code. The result is a verdict and a proposal: this skill changes no code and posts nothing.

## Inputs

- `comment=<text, or a JSON thread or comment>`: the comment, with its whole thread when there is one. A thread can carry `path`, `line`, `original_line` and `outdated`. Required.
- `dir=<path>`: the repo to read. Default: the current folder.
- `intent=<text>`: what the change under review is meant to do.
- `notes=<text>`: what was already decided on other comments in the same review, so this one doesn't contradict them.

## Process

1. **Read the thread.** Get what the reviewer actually asks for, including later replies that narrowed or changed it. If it's a question, the answer is the point.
2. **Read the code.** The lines the comment is on, plus their callers, callees and tests. For an outdated comment, find where the code went (`original_line` is where it was) and check whether it still applies or was already fixed.
3. **Judge.** Is the reviewer right, for this code and this intent? Back it with evidence: a `path:line`, a failing case, a test, a convention in the repo. Taste with no case behind it is a weak argument, from either side.
4. **Propose.**
   - `change`: the reviewer is right, at least in part. Write the smallest plan that settles the comment, with a `verify` check for each step. Don't fix nearby things the comment didn't ask for; list them under `Also noticed` instead.
   - `reply-only`: no change is needed: the comment is wrong, already handled, out of scope, or a question. Draft the answer.

## Output

```
<author> on <path:line> (outdated)
Asks: <what the reviewer wants, one sentence>
Verdict: agree | partly agree | disagree | already done — <why, with evidence>
Action: change | reply-only

Plan:                                  (change only)
1. <step> (files: <paths>) → verify: <check>

Reply: <one or two sentences: what will be done, or the answer>
Also noticed: <only if there is something>
```

The plan uses the same shape as a plan the user approves before work starts, so a caller can hand it on as is.
