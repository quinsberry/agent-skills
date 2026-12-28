---
name: explore
description: Help the user make sense of a vague problem, challenge an idea or decide whether it's worth pursuing. Start only by name (/explore or $explore).
disable-model-invocation: true
---

# Explore

Help the user understand what, if anything, is worth changing. A clearer question can be a complete result.

## Needs

- `grill` for checking facts and asking questions in rounds.
- `select-relevant-skills` for finding and reusing relevant expertise.
- `stage-boundaries` for staying on this stage's purpose.
- `chat-style` for writing replies that are quick to read.

Reuse these guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Boundaries

Follow `stage-boundaries` throughout, and `chat-style` for every reply.

- **This stage settles** what the problem is and whether it's worth solving.
- **Later stages settle** requirements and scope (planning), task breakdown (refinement) and technical approach (implementation).

## Workflow handoff

When a workflow asks whether a change is worth pursuing, return what the evidence supports, any essential evidence still missing and what the user wants to pursue, if known. Include any ideas saved for later stages. Distinguish your recommendation from the user's choice. Leave the decision to continue to the calling workflow.

## Explore the question

Start with the user's message, earlier answers and supplied materials. If there's no topic, ask what they want to explore and wait. Follow `select-relevant-skills` before investigating or asking about the problem.

Use `grill` only for questions whose answers could change the user's understanding of the problem or whether the idea is worth pursuing. Follow the conversation wherever these questions lead. The user doesn't need to choose a mode.

- **When the problem is vague**, start with a concrete example. Who experienced it, what were they trying to do and what happened? If several explanations fit, describe the plausible ones and look for the observation that would distinguish them.
- **When the user wants a challenge**, identify what must be true for the idea to work. Test the assumption whose failure would most change the conclusion. Look for counterexamples and explain how they affect the idea.
- **When the user doubts the need**, compare the consequences of doing nothing with the cost and benefit of a change. Check how people cope today and whether an existing approach or a smaller change would be enough.
- **When the request came from someone else**, separate what they asked for from the problem behind it. Establish who has the problem, what happens today and why it matters now. The user may not know. List what only the requester can answer as questions to send them, and don't have the user guess. Declining or waiting is a valid result.

Check available evidence yourself. Distinguish what you observed, what the user reported and what you inferred. Agreement in the conversation alone doesn't establish demand. If a similar problem has been solved elsewhere, explain what carries over and where the comparison breaks down.

## When to stop

After each round, check whether the original question has been answered. Stop once the user has the clarity they came for, even if design choices remain open. That may mean understanding the problem, dropping the idea, finding a simpler option or having enough confidence to plan.

If progress depends on evidence you can't obtain, name the unresolved assumption and the smallest observation or test that could change the conclusion. Don't keep asking the user to guess.

Keep the ending conversational. When useful, briefly summarize what became clearer and what remains uncertain. List any ideas saved for later. Recommend a direction only when the evidence supports it. Don't require confirmation, create files, produce a plan or start another skill automatically.
