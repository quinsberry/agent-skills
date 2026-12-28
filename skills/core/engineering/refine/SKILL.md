---
name: refine
description: Break agreed requirements into ordered, independently verifiable tasks. Start only by name (/refine or $refine).
disable-model-invocation: true
---

# Refine

Use the conversation, issue or supplied plan. Return a breakdown in chat. Don't edit files, create tickets or start implementation.

## Needs

- `grill` for questions that affect the breakdown.
- `stage-boundaries` for staying on this stage's purpose.

Reuse these guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If one is missing, stop and name the skill to install.

## Boundaries

Follow `stage-boundaries` throughout.

- **This stage settles** how the work splits into tasks, their order and how to check each one.
- **Later stages settle** how each task is built (implementation).
- **Settled earlier**: the goal, requirements, scope and success criteria (planning). If one is missing or contradictory in a way that needs more than a question or two, hand over instead of planning here.

## Process

1. Identify the desired outcomes, constraints and exclusions. Check existing behavior and project conventions. Use `grill` only if a missing decision changes task boundaries, dependencies or acceptance criteria.
2. Keep one task if the work is manageable to implement and review together. Otherwise split by observable outcome. Use examples to check a general rule without narrowing it or creating a task per example. Keep tests and required documentation with the behavior they cover. Each task should leave the project working once its prerequisites are met.
3. Assign each shared result to one task that needs it. Split it out if it can be verified independently and doing so lets other tasks proceed in parallel.
4. Order prerequisites first. Check that every agreed outcome is covered, no task depends on a later one, and each can be verified without unfinished work. Recommend a first ready task and say why. When tasks can proceed in parallel, say which ones and when.

## Result

Repeat this for each task. Use stable IDs so a caller can select one.

- **T1 — <outcome>**
  - Scope — what changes and what stays out
  - Depends on — earlier task IDs and external prerequisites, with the result needed from each, or none
  - Acceptance criteria — observable results and how to check each one

Flag any blocked tasks and what would unblock them. List ideas saved for later under the task they concern. Task selection never authorizes edits.
