---
name: review-tickets
description: Check whether epics, stories, tasks, bugs and spikes are ready for a team to start on, and list what's unclear, missing or untestable. Changes nothing. Start only by name (/review-tickets or $review-tickets).
disable-model-invocation: true
---

# Review Tickets

Read the tickets as a developer who wasn't in the room. Could they start without asking the author anything? Return findings. Never edit a ticket.

## Inputs

- `tickets=<paths or text>`: what to review. Otherwise use the tickets in the conversation, or ask.
- `definition=<text or file>`: the agreed goal, scope and success measures. Otherwise use the epic. If there's neither, skip the checks that need it and say so.
- `format=<text or file>`: the team's own format, if the user confirmed one. Otherwise check against `ticket-format`.
- `before=<paths>`: original versions of published tickets paired with their proposed edits.
- `only=<paths>`: report on these tickets only, reading the others for context.

## Needs

- `ticket-format`: the templates and writing rules to check against.
- `ticket-tracker`: how to read tickets and their links.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Checks

For each edit with `before=`, compare the proposal to its original, including relationships. Apply the checks below to the differences and their consequences. Flag unrequested changes. Block issues introduced by the edit that meet the blocking criteria and existing problems that make this change ambiguous or unsafe. Unrelated existing issues, including format defects, are at most minor observations. Keep the full checks for new tickets and tickets without a baseline.

Read every ticket in full. Use its recorded type or the type supplied with pasted text. Ask if unclear, especially for stories and tasks. Then check:

1. **Format.** Every section is there, in order, with nothing added and no placeholder left. The title follows the rules. With `format=`, check against that instead.
2. **Clarity.** Each ticket makes sense by itself. Look for undefined terms, two readings of the same sentence and references to conversations.
3. **Completion.** Use the declared type and the corresponding guidance in `ticket-format`. Each check must have a clear pass or fail result.
   - Story — Can a real user achieve one meaningful result, including relevant failure cases?
   - Task — Can the named role or team verify one operational or technical result?
   - Bug — Are impact, expected and observed behavior clear, with a way to verify the fix? Unknown reproduction steps alone are fine.
   - Spike — Are the question, boundaries, evidence to gather and expected decision or deliverable clear? Neither an answer nor a timebox is required.
   - Epic — Do the goal, scope and success measures agree with any listed children?
4. **Type.** Flag missing or ambiguous types and mismatches with the agreed result. Never reject a task for lacking a user-facing feature.
5. **Fit with the goal.** Every agreed outcome is covered, and nothing goes beyond the scope. Check whether an example became an extra obligation or narrowed a general rule to the cases listed. Where the definition and a ticket disagree, name both.
6. **The set as a whole.** No two tickets require the same work or contradict each other. For each dependency, identify the result the dependent ticket needs. Flag links that impose an order without a real prerequisite. Every link works. No ticket depends on a later one or on itself through others.
7. **Unsupported claims.** Numbers, quotes and technical statements come from the definition or another named source. Mark missing facts as unknown. Only questions that could change the agreed scope of this work block publication.

## Findings

Report only problems that would mislead or stop someone working from the ticket, or that break the format. Leave out matters of taste. Quote the text at fault.

```
**<Ready | Not ready>**: <n> blocking, <n> minor

1. **<Blocking | Minor>** - <ticket title>, <section>
   - Problem: "<quoted text>" <what goes wrong because of it>
   - Fix: <the smallest change that solves it, or the question to answer first>
```

**Blocking** means that a developer could build the wrong thing, couldn't start or couldn't tell when they're done. Format violations are blocking within the review scope above. Everything else is minor. With no findings, return the first line and say what you checked.

A question marked as blocking publication always makes the result **Not ready**, even if the ticket is otherwise fine. If a fix would change the agreed scope, say so instead of proposing new wording.
