---
name: plan
description: Interview the user about a plan, idea or decision and return a structured record of the agreed outcome, choices and open questions. Start only by name (/plan or $plan).
disable-model-invocation: true
---

# Plan

Use `grill` to settle the choices that shape the outcome. Return a plan someone can understand without reading the conversation, then stop. Confirmation covers the record only and never authorizes implementation.

## Inputs

- `topic=<text or file>` sets the subject. Otherwise use the user's message and the conversation.
- `out=<path>` also saves the record to that file. This is the only file the skill may change. By default, reply in chat only.

## Needs

- `grill`: how to ask the rounds of questions and when they're done.
- `select-relevant-skills`: how to select and reuse relevant user and project skills.
- `scope-boundaries`: how to keep the discussion within scope.
- `chat-style`: how to write replies that are quick to read.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Boundaries

Follow `scope-boundaries` throughout, and `chat-style` for every reply.

Settle the intended outcome, scope, constraints and how to judge success. Leave task breakdown and execution details open unless they affect the outcome or are themselves the subject of the decision.

For example, whether data stays on the device or syncs affects what the user gets. A library choice usually doesn't, unless the user asked to choose a library.

## Caller handoff

For a change the user wants to pursue, settle what it should accomplish, its scope and how to judge success. Reuse earlier findings and decisions. A choice is settled only if the user made it or accepted it knowing what it involves. Treat parts of the design that an agent introduced and the user never weighed as open, and check them like any other proposal.

Follow the full [process](#process), with these differences:

- **Summary:** add the success criteria, constraints and any delivery terms the caller supplies. Mark any success criteria you inferred as proposed.
- **Questions:** if no open choice could change the outcome, skip them and go straight to the summary.
- **Confirmation:** still required, but don't ask again about anything the user already confirmed. Distinguish informational defaults from delivery terms that need agreement, as specified by the caller. If only those terms need confirmation, ask just about them. Informational defaults never trigger a new confirmation.
- **Result:** return **Confirmed** with the approved record, **Draft** with the unfinished record and blockers, or **Cancelled** without creating a record. Include saved suggestions separately. Return the result to the caller without also printing it. Only explicit confirmation of the applicable summary counts as approval.

When a caller returns here because a decision no longer holds, reopen only that decision and the ones that depend on it. Confirm the revised plan with the user, then return it with what changed, why and what it affects.

## Process

1. **Load the guidelines** as described in [Needs](#needs). If the topic is missing, ask what to plan and wait.
2. **Check the facts.** Start from the user's latest instructions, earlier decisions and supplied materials. Follow `select-relevant-skills` before researching trade-offs or asking about constraints. Check relevant facts against current sources using `grill`'s fact-finding instructions. Stop researching when more detail would no longer affect a choice. If sources conflict, explain the discrepancy and ask about the intended outcome where it remains unclear.
3. **Ask.** Follow `grill`'s rounds. Establish the problem, who it affects and what success looks like before settling the approach. For a change to existing behavior, clarify what it replaces. For something people install, store or upgrade, also cover how it's updated and removed, what happens to existing copies and what happens when someone bypasses it. Ask only about gaps that could change the plan. Leave implementation details open unless they constrain the outcome.
4. **Track decisions.** Record each accepted choice, its rationale and what depends on it. A recommendation or an unanswered question stays open. When an answer changes, discard superseded conclusions and revisit only affected choices.
5. **Confirm.** Once the rounds are complete, summarize the goal and each decision in one line apiece. Ask whether this captures the agreement and wait. Handle any other reply as described in [Changes to the plan](#changes-to-the-plan). If the user already confirmed that summary, go straight to the record.

If the user asks to wrap up early, skip further questions and return a **Draft**. List unresolved choices and missing evidence under **Open questions**, including what each blocks. If confirmation is pending, say so. If the user cancels, stop.

### Changes to the plan

Apply this while the summary awaits confirmation, and again if the user returns to the plan after the record:

- **Question**: answer it. A question changes no decision and never counts as confirmation. If confirmation is still pending, ask for it again.
- **Correction, addition or new idea within scope**: add it to `grill`'s design tree and run its rounds on that part and the decisions it affects. Check for blind spots and conflicts with settled choices, even if the user has already decided to include it. Leave everything else settled. Skip the questions if no open choice could change the outcome. Then show the revision as `chat-style` describes and wait for confirmation, which covers the whole revised summary. If the record was already returned, return an updated one.

Keep out-of-scope suggestions separate from revisions. They do not confirm or change the plan.

## Record

Show the record in chat, unless another skill called this one. Then return it as described in [Caller handoff](#caller-handoff). Keep **Goal** and **Decisions** even in a draft with no decisions yet. Omit empty sections and optional details. If `out=` was supplied, save the same record there and report the path.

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

## Ideas for later

- <saved suggestion, still undecided>

## Next steps

1. <agreed action, in dependency order>
```

Put each decision after the choices it depends on. Use the project's terms and preserve exact names that matter to the agreement. Cut details that don’t help someone understand the goal, scope, decisions, reasons or what to do, check or decide next. Leave out the interview transcript, incidental research and options that were merely discussed, except saved suggestions. Never invent reasons, success criteria, owners or follow-up work to fill the template.
