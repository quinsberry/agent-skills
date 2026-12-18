---
name: implement
description: Do a piece of work the user asked for, from the conversation and their input. Fills the gaps with rounds of questions, shows a plan and waits for approval, does the work, and checks it. Works for any task, not only code. Use only when the user asks to get something done, e.g. "/implement", "implement this", "let's do that", "go ahead and build it". Not for questions or explanations.
disable-model-invocation: true
---

## Overview

Do the work the user asked for. The **gate** is the spine: nothing is changed until the user approves the plan. Every step before it only reads and asks.

The task can be anything: code, docs, config, research, a file to write. This skill doesn't review its own code changes; a caller that wants a review runs one after it.

## Inputs

All optional. A person usually passes none; a calling skill can pass these.

- `plan=<text or file>`: a plan already written in the [plan shape](#4-plan-and-wait-for-approval). Start from it: in step 2, ask only about what it leaves unclear. The gate in step 4 still applies.
- `allow-dirty`: skip step 3. For a caller that runs this skill several times in a row on the same tree, where the earlier runs' changes are expected.

## Needs

This skill reads two internal skills from this same repo:

- `think-first`: how to work (think first, keep it simple, change only what's needed, verify).
- `grill`: how to ask questions.

Read each at `../<skill>/SKILL.md` (installed next to this skill), or else go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Neither can be started as a skill, so read their files directly; don't start them through a skill tool. If either file is missing, stop and say which skill to install.

## Process

### 1. Load the guidelines

Read `think-first` and `grill` as [Needs](#needs) describes. Follow `think-first` in every step below.

### 2. Understand the task

Gather what the task needs from the conversation and the user's input. Look up facts yourself (files, tools, docs); never ask the user for something you can find.

List what is still unclear: missing decisions, several possible readings, assumptions you'd otherwise make silently. If the list is empty, go to step 3. Otherwise ask in rounds, exactly as `grill` describes: numbered questions, a recommended answer for each, the whole frontier per round, until nothing is left unclear.

### 3. Check the starting point

If the work will change code in a git repo and `git status --porcelain` shows uncommitted changes, ask the user once: work on top of them (they'll be mixed with your changes), or wait while they commit or stash them. Skip this when the tree is clean, no code will change, or `allow-dirty` was passed.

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

### 7. Check the result

Re-read what you produced against the plan and every `verify` check. Fix any gap, then check again.

### 8. Report

Tell the user, briefly:
- what changed (files or results);
- which checks ran and passed.

Don't commit. The user asks for that when they want it.
