---
name: refine
description: Break agreed requirements into ordered, independently verifiable tasks. Start only by name (/refine or $refine).
disable-model-invocation: true
---

# Refine

Use the conversation, issue or supplied plan. Return a breakdown in chat. Don't edit files, create tickets or start implementation.

## Needs

- `grill` for questions that affect the breakdown.

Read it directly at `../grill/SKILL.md` when installed side by side. Otherwise go up to this repo's `skills/` folder and read `internal/grill/SKILL.md`. If missing, stop and name the missing skill.

## Process

1. Identify the desired outcomes, constraints and exclusions. Check existing behavior and project conventions. Use `grill` only if a missing decision changes task boundaries, dependencies or acceptance criteria.
2. Keep one task if the work fits one review. Otherwise split by observable outcome. Keep tests and required documentation with the behavior they cover. Each task should leave the project working once its prerequisites are met.
3. Order prerequisites first. Check that every agreed outcome is covered, no task depends on a later one, and each can be verified without unfinished work. Recommend a first ready task and say why.

## Result

Repeat this for each task. Use stable IDs so a caller can select one.

- **T1 — <outcome>**
  - Scope — what changes and what stays out
  - Depends on — earlier task IDs and external prerequisites, or none
  - Acceptance criteria — observable results and how to check each one

Flag any blocked tasks and what would unblock them. Task selection never authorizes edits.
