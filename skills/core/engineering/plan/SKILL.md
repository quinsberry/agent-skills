---
name: plan
description: Interview the user about a plan, idea or decision and return a structured record of the agreed outcome, choices and open questions. Start only by name (/plan or $plan).
disable-model-invocation: true
---

# Plan

Use `grill` to settle the choices that shape the outcome. Return a plan someone can understand without reading the conversation. Stop there. Confirmation covers the record only and never authorizes implementation.

## Inputs

- `topic=<text or file>` sets the subject. Otherwise use the user's message and the conversation.
- `out=<path>` also saves the record to that file. This is the only file the skill may change. By default, reply in chat only.

## Needs

This skill reads one internal skill from this same repo:

- `grill`: how to ask the rounds of questions and when they're done.

Read it at `../grill/SKILL.md` (installed next to this skill), or else go up to this repo's `skills/` folder and read `internal/grill/SKILL.md` there. It can't be started as a skill, so read its file directly; don't start it through a skill tool. If the file is missing, stop and say which skill to install.

## Process

1. Read `grill` as described in [Needs](#needs). If the topic is missing, ask what to plan and wait.
2. Start from the user's latest instructions, earlier decisions and supplied materials. Check relevant facts against current sources using `grill`'s fact-finding instructions. Stop researching when more detail would no longer affect a choice. If sources conflict, explain the discrepancy and ask about the intended outcome where it remains unclear.
3. Follow `grill`'s rounds. Establish the problem, who it affects and what success looks like before settling the approach. For a change to existing behavior, clarify what it replaces. Ask only about gaps that could change the plan. Leave implementation details open unless they constrain the outcome or the user wants to settle them.
4. Track each accepted choice, its rationale and what depends on it. A recommendation or an unanswered question stays open. When an answer changes, discard superseded conclusions and revisit only affected choices.
5. Once the rounds are complete, summarize the goal and each decision in one line apiece. Ask whether this captures the agreement and wait. Resolve corrections through `grill` and confirm the revised summary. If the user already confirmed that summary, go straight to the record.

If the user asks to wrap up early, skip further questions and return a **Draft**. List unresolved choices and missing evidence under **Open questions**, including what each blocks. If confirmation is pending, say so. If the user cancels, stop.

## Record

Show the record in chat. Keep **Goal** and **Decisions** even in a draft with no decisions yet. Omit empty sections and optional details. If `out=` was supplied, save the same record there and report the path.

```markdown
# Plan — <short title>

**Goal** — <who faces what problem and the intended outcome>

## Decisions

1. **<choice>** — <agreed behavior or approach>
   - Why — <reason the user gave or accepted>
   - Rejected — <alternative explicitly ruled out and why, if known>

## Success criteria

- <observable outcome or example the user agreed would count as success>

## Constraints

- <requirement or verified fact that limits the choices, with its source where useful>

## Out of scope

- <work explicitly excluded from this plan>

## Open questions

- <unsettled choice or missing fact, what it blocks and how to resolve it if known>

## Next steps

1. <agreed action, in dependency order>
```

Put each decision after the choices it depends on. Use the project's terms and preserve exact names that matter to the agreement. Leave out the interview transcript, incidental research and options that were merely discussed. Never invent reasons, success criteria, owners or follow-up work to fill the template.
