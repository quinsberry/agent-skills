---
name: implement
description: Carry out a task from the conversation, agreed decisions or an execution plan. Resolve blockers, get approval for the execution steps, do the work and verify it. Start only by name (/implement or $implement).
disable-model-invocation: true
---

## Overview

Do the work the user asked for. The **gate** is the spine: nothing is changed until the user approves the plan. Every step before it only reads and asks.

The task can be anything: code, docs, config, research, a file to write. This skill doesn't review its own code changes; a caller that wants a review runs one after it.

## Inputs

All optional. A person usually passes none; a calling skill can pass these.

- `plan=<text or file>`: supply agreed decisions (goal, requirements, constraints and success criteria), execution steps (files and checks), or both. Without it, use the conversation. Step 4 still requires approval to make changes.
- `allow-dirty`: skip step 3. For a caller that runs this skill several times in a row on the same tree, where the earlier runs' changes are expected, or one that already recorded existing changes and keeps them separate.

## Needs

- `think-first`: how to work (think first, keep it simple, change only what's needed, verify).
- `grill`: how to ask questions.
- `select-relevant-skills`: how to select and reuse relevant user and project skills.
- `stage-boundaries`: how to stay on this stage's purpose.
- `chat-style`: how to write replies that are quick to read.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Boundaries

Follow `stage-boundaries` throughout, and `chat-style` for every reply.

- **This stage settles** the technical approach, execution steps and checks.
- **Settled earlier**: the goal, requirements, scope and success criteria (planning) and task boundaries (refinement).

## Process

### 1. Load the guidelines

Load the guidelines in [Needs](#needs). Follow `think-first` in every step below.

### 2. Resolve execution blockers

Read the request, conversation and any supplied plan. Preserve agreed decisions, constraints and scope. Consider ideas saved from earlier stages as suggestions. Say which ones the execution plan uses. Follow `select-relevant-skills` from execution planning through verification. Check relevant facts yourself in the code, docs or other available sources. For routine details, open the closest existing example in the project and follow its language, layout and tooling. Check what the installed tool versions already provide instead of relying on memory.

Ask only when a conflict or missing decision blocks correct execution. Use `grill` for those questions and leave settled choices alone. A draft's open question matters only if it blocks this task. If the goal or scope still needs substantial discovery, hand over as `stage-boundaries` describes. On its own, suggest `/plan` (Claude Code) or `$plan` (Codex) and wait for direction.

### 3. Check the starting point

If the work will change code in a git repo and `git status --porcelain` shows uncommitted changes, ask the user once: work on top of them (they'll be mixed with your changes), or wait while they commit or stash them. Skip this when the tree is clean, no code will change, or `allow-dirty` was passed.

### 4. Plan and wait for approval

Reuse any supplied execution steps and checks. Fill in missing details and add only the steps needed to cover the agreed outcome. If there are no steps, derive the smallest execution plan from the request and agreed decisions. Use the success criteria to choose checks.

Show the execution plan in this shape:

```
Goal: <one sentence>
Assumptions: <only the ones that matter, or "none">
Adds: <each new dependency, config file, stored state or hand-maintained file> instead of <what you checked>, because <what fails without it>, or "none"

1. <step> (files: <paths>) → verify: <check>
2. <step> (files: <paths>) → verify: <check>
```

Before listing anything under `Adds`, check whether the project, its tools or its data already cover the need, or whether it can be derived or generated. Judge this for the environment where the code runs. If you could do without it at some cost, name the cost so the user can choose. For new code or packages, name the existing file whose language and layout you follow.

Every step has a `verify` check that proves it worked. Confirming the requirements alone does not authorize changes. Then ask for approval and **wait**. Always, even for a one-line task.

If the user asks for changes, show the revision as `chat-style` describes. Approval then covers the whole revised plan. Don't start until they approve.

### 5. Do the work

Follow the approved plan and `think-first`. If you find that the plan has to change in a real way (a new step, a different approach, a file outside the plan, something new that belongs under `Adds`), stop, say why, and get approval for the change. Small details inside a step don't need it.

If an agreed requirement, the scope, a success criterion or a task boundary no longer holds, a new execution step can't fix that. Stop editing and hand over as `stage-boundaries` describes. Say which finished work stays valid. When the revised decisions come back, return to step 4: keep that work, revise only the affected steps and get approval before resuming.

### 6. Verify

Run every step's `verify` check. For code, also run the project's typecheck and tests, if it has them. Fix what fails and run the checks again until they pass.

### 7. Check the result

Re-read what you produced against the plan and every `verify` check. Fix any gap, then check again.

### 8. Report

Tell the user, briefly:
- what changed (files or results);
- which checks ran and passed.

Don't commit. The user asks for that when they want it.
