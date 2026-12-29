---
name: implement
description: Carry out a task from the conversation, agreed decisions or an execution plan. Resolve blockers, get approval for the execution steps, do the work and verify it. Start only by name (/implement or $implement).
disable-model-invocation: true
---

## Overview

Do the work the user asked for: code, docs, config, research or anything else. Read and ask only until the user approves the execution plan. Verify the result. Independent review and commits are outside scope.

## Inputs

All optional. A person usually passes none; a calling skill can pass these.

- `plan=<text or file>`: supply agreed decisions (goal, requirements, constraints and success criteria), execution steps (files and checks), or both. Without it, use the conversation. Supplying execution steps does not approve them.
- `allow-dirty`: skip **Check the starting point**. For a caller that runs this skill several times in a row on the same tree, where the earlier runs' changes are expected, or one that already recorded existing changes and keeps them separate.
- `pause-before-edits`: after execution approval, return **Ready** with the approved plan and wait for the caller to resume. No edits yet.
- `verify-only`: recheck an existing result against the agreed outcomes and applicable checks. Report gaps without editing or requesting execution approval.

## Caller handoff

- **Resume** the same approved work after preparation. Check that the plan still applies to the actual starting state. If unchanged, continue directly with the approved steps without another prompt. Otherwise apply the revision rules. A new run with a supplied plan still needs approval.
- **Revisions** require approval for a new step, different approach, additional file or new item under `Adds`. Small details within a step don't. Apply this rule to fixes too. Keep valid work and show only affected revisions. Honor any requested pause again after approval.
- **Follow-up edits** to a completed result can reuse the approved plan when the user explicitly requests the exact edit and it fits the agreed scope and approach. Treat that request as approval for the specified adjustment only. Check the starting state again, then make and verify that edit without a second approval or preparation pause. Any additional work follows the normal revision rules.
- **Result** returns the report to the caller instead of printing it separately. If blocked, return the reason, affected decisions, valid work and remaining checks. Cancellation ends work immediately. Neither outcome counts as success.

## Needs

- `think-first`: how to work (think first, keep it simple, change only what's needed, verify).
- `grill`: how to ask questions.
- `select-relevant-skills`: how to select and reuse relevant user and project skills.
- `scope-boundaries`: how to keep the discussion within scope.
- `chat-style`: how to write replies that are quick to read.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Boundaries

Follow `scope-boundaries` throughout, and `chat-style` for every reply.

Choose the technical approach, execution steps and checks for the requested work. Respect the agreed goal, requirements, scope, success criteria and any task boundaries. Don't change them to fit an approach.

## Process

### 1. Load the guidelines

Load the guidelines in [Needs](#needs). Follow `think-first` throughout. Read the request, conversation and any supplied plan or result. Apply `select-relevant-skills` before choosing a mode, reusing relevant guidance through verification.

For `verify-only`, go directly to verification without making fixes. For a resume or follow-up, use the [caller handoff](#caller-handoff) to continue the existing work. For a new task, follow the steps below.

### 2. Resolve execution blockers

Preserve agreed decisions, constraints and scope. Treat saved ideas as suggestions. Say which ones the execution plan uses. Check relevant facts yourself in the code, docs or other available sources. For routine details, open the closest existing example in the project and follow its language, layout and tooling. Check what the installed tool versions already provide instead of relying on memory.

Ask only when a conflict or missing decision blocks correct execution. Use `grill` for those questions and leave settled choices alone. A draft's open question matters only if it blocks this task. If the goal or scope still needs substantial discovery, stop and explain what must be settled before you can propose execution steps.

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

Every step needs a `verify` check that proves it worked. Ask for approval and **wait**, even for a one-line task or if the user already confirmed the requirements.

If the user asks for changes, show the revision as `chat-style` describes. Then wait again. Approval covers the whole revised plan.

If `pause-before-edits` was requested, return **Ready** now.

### 5. Do the work

Follow the approved plan and `think-first`. Stop before any revision that needs approval under [Caller handoff](#caller-handoff). Explain why and get the revised plan approved.

If an agreed requirement, the scope, a success criterion or a task boundary no longer holds, a new execution step can't fix that. Stop editing and report the blocker as `scope-boundaries` describes. When the revised decisions come back, return to **Plan and wait for approval**. Keep finished work that remains valid, revise only the affected steps and get approval before resuming.

### 6. Verify

Run each step's check and the project's required checks. For code, include typechecking and tests where available. On a recheck, reuse valid evidence for unaffected outcomes and rerun affected checks and any mandatory checks. For each agreed outcome record what you ran, what you expected and what you observed. Exercise the behavior directly, for example with a regression test or a UI walkthrough.

Compare the result with the plan. In `verify-only` mode, report gaps without fixing them. Otherwise fix gaps caused by the change within the approved work and rerun affected checks. Respect revision rules. Report unrelated failures, missing evidence or blocked checks without expanding scope. Never claim an unverified outcome passed.

### 7. Report

Report **Verified** only when every required outcome and check passed. Otherwise report **Blocked** with the gaps and what would unblock them. Include changed files or results, evidence per outcome, check results, limitations and saved suggestions. Keep standalone replies brief.
