---
name: implement
description: Do a piece of work the user asked for, from the conversation and their input. Fills the gaps with rounds of questions, shows a plan and waits for approval, does the work, checks it, and for code changes loops on the review-changes skill until the review is clean. Works for any task, not only code. Use only when the user asks to get something done, e.g. "/implement", "implement this", "let's do that", "go ahead and build it". Not for questions or explanations.
---

## Reviewer

Who reviews code changes in step 7. Edit these by hand to change them.

- `reviewer-provider`: `codex` (`self` means you review in place)
- `reviewer-model`: `gpt-6.2-sol`
- `reviewer-effort`: `high`

## Overview

Do the work the user asked for. The **gate** is the spine: nothing is changed until the user approves the plan. Every step before it only reads and asks.

The task can be anything: code, docs, config, research, a file to write. Only step 7 is about code.

## Needs

This skill reads two sibling skills from this same repo, next to this file's folder:

- `../think-first/SKILL.md`: how to work (think first, keep it simple, change only what's needed, verify).
- `../grill/SKILL.md`: how to ask questions.

Both run only when started by hand, so read their files directly; don't start them through a skill tool. If either file is missing, stop and say which skill to install. For code changes it also needs **`review-changes`**, from this same repo. If it isn't installed when step 7 needs it, stop and say so.

## Process

### 1. Load the guidelines

Read `../think-first/SKILL.md` and `../grill/SKILL.md`. Follow `think-first` in every step below.

### 2. Understand the task

Gather what the task needs from the conversation and the user's input. Look up facts yourself (files, tools, docs); never ask the user for something you can find.

List what is still unclear: missing decisions, several possible readings, assumptions you'd otherwise make silently. If the list is empty, go to step 3. Otherwise ask in rounds, exactly as `grill` describes: numbered questions, a recommended answer for each, the whole frontier per round, until nothing is left unclear.

### 3. Check the starting point

If the work will change code in a git repo and `git status --porcelain` shows uncommitted changes, ask the user once: include them in the review, or wait while they commit or stash them. Skip this when the tree is clean or no code will change.

### 4. Plan and wait for approval

Show the plan in this shape:

```
Goal: <one sentence>
Assumptions: <only the ones that matter, or "none">

1. <step> (files: <paths>) → verify: <check>
2. <step> (files: <paths>) → verify: <check>
```

Every step has a `verify` check that proves it worked. Then ask for approval and **wait**. Always, even for a one-line task.

If the user asks for changes, revise and show the full plan again. Don't start until they approve.

### 5. Do the work

Follow the approved plan and `think-first`. If you find that the plan has to change in a real way (a new step, a different approach, a file outside the plan), stop, say why, and get approval for the change. Small details inside a step don't need it.

### 6. Verify

Run every step's `verify` check. For code, also run the project's typecheck and tests, if it has them. Fix what fails and run the checks again until they pass.

### 7. Review

**If code changed:** use the `review-changes` skill on the uncommitted changes, with `intent=<the plan's goal and steps, in two or three sentences>`. Always pass `reviewer-provider`, `reviewer-model` and `reviewer-effort` from [Reviewer](#reviewer). Never fall back to another reviewer without asking. If it reports that the reviewer couldn't be reached, stop and tell the user.

Then, for each finding:
- `bug`, `risk`, `nit` about this change: fix it.
- `q`, or a finding you believe is wrong: don't fix it and don't drop it. Show it to the user with your reasoning.

After fixing, re-run step 6, then `review-changes` again. The loop ends when a review has nothing left to fix. After **3** reviews that still had findings to fix, stop: show what's left and ask the user how to go on.

**If no code changed:** re-read what you produced against the plan and every `verify` check. Fix any gap, then check again. No review loop.

### 8. Report

Tell the user, briefly:
- what changed (files or results);
- which checks ran and passed;
- the last review's `reviewed by` line and verdict, plus any findings left for them (code only).

Don't commit. The user asks for that when they want it.
