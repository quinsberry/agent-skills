---
name: review-stories
description: Check whether epics and stories are ready for a team to start on, and list what's unclear, missing or untestable. Changes nothing. Start only by name (/review-stories or $review-stories).
disable-model-invocation: true
---

# Review Stories

Read the tickets as a developer who wasn't in the room. Could they start without asking the author anything? Return findings. Never edit a ticket.

## Inputs

- `tickets=<paths or text>`: what to review. Otherwise use the tickets in the conversation, or ask.
- `definition=<text or file>`: the agreed goal, scope and success measures. Otherwise use the epic. If there's neither, skip the checks that need it and say so.
- `format=<text or file>`: the team's own format, if the user confirmed one. Otherwise check against `ticket-format`.
- `only=<paths>`: report on these tickets only, reading the others for context.

## Needs

- `ticket-format`: the templates and writing rules to check against.
- `ticket-tracker`: how to read tickets and their links.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Checks

Read every ticket in full, then check:

1. **Format.** Every section is there, in order, with nothing added and no placeholder left. The title follows the rules. With `format=`, check against that instead.
2. **Clarity.** Each ticket makes sense by itself. Look for undefined terms, two readings of the same sentence and references to conversations.
3. **Acceptance criteria.** Each one can be answered yes or no. Together they show that the story's "so that" was achieved, including the failures a user would notice.
4. **Size and value.** Each story gives a user one main result they can notice. It isn't a technical task or a bundle of several stories.
5. **Fit with the goal.** Every agreed outcome is covered, and nothing goes beyond the scope. Where the definition and a ticket disagree, name both.
6. **The set as a whole.** Stories don't overlap or contradict each other. Every link works. No story depends on a later one or on itself through others.
7. **Unsupported claims.** Numbers, quotes and technical statements come from the definition or another named source. Unknowns appear as questions, and any that could change the scope are marked as blocking.

## Findings

Report only problems that would mislead or stop someone working from the ticket, or that break the format. Leave out matters of taste. Quote the text at fault.

```
**<Ready | Not ready>**: <n> blocking, <n> minor

1. **<Blocking | Minor>** - <ticket title>, <section>
   - Problem: "<quoted text>" <what goes wrong because of it>
   - Fix: <the smallest change that solves it, or the question to answer first>
```

**Blocking** means that a developer could build the wrong thing, couldn't start or couldn't tell when they're done. Any break from the format is also blocking. Everything else is minor. With no findings, return the first line and say what you checked.

A question marked as blocking publication always makes the result **Not ready**, even if the ticket is otherwise fine. If a fix would change the agreed scope, say so instead of proposing new wording.
