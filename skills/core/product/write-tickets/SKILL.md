---
name: write-tickets
description: Draft tickets in work order for an agreed goal, with an epic when there's more than one. Start only by name (/write-tickets or $write-tickets).
disable-model-invocation: true
---

# Write Tickets

Turn an agreed goal into draft tickets that a team can work from. Save them as files. Publish nothing.

## Inputs

All optional.

- `definition=<text or file>`: the agreed problem, users, goal, scope and success measures. Otherwise use the conversation.
- `folder=<path>`: where to save the drafts. Otherwise agree on one as `ticket-tracker` describes.
- `format=<text or file>`: the team's own format, if the user confirmed one.
- `epic=<path or key>`: an existing epic to add the tickets to. Don't write another epic.
- `changes=<list>`: what to change in existing drafts, by path. See [Change existing drafts](#change-existing-drafts).

## Needs

- `ticket-format`: the templates and writing rules.
- `ticket-tracker`: where drafts go and how files are named and linked.
- `grill`: how to ask questions.
- `stage-boundaries`: how to stay on this stage's purpose.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Boundaries

Follow `stage-boundaries` throughout.

- **This stage settles** how the goal splits into tickets, their order and what each ticket says.
- **Later stages settle** technical design, estimates and how developers divide the work.
- **Settled earlier**: the problem, users, goal, scope and success measures. If one is missing or contradictory in a way that needs more than a question or two, hand over. On its own, suggest `/plan` (Claude Code) or `$plan` (Codex).

## Process

### 1. Get the goal

Read the definition and any material it links to. Check that you know who has the problem, what should be different for them and what's out of scope. Use `grill` only for gaps that would change the split or the acceptance criteria.

Don't assume the user can read the code or answer technical questions. Record those as questions for the team.

### 2. Choose types and split the work

Use the requested type when supplied. Otherwise choose by the agreed result. Ask when the distinction would change the work. Never infer type from the shared story and task description alone.

- **Story** — One useful result a person can see or use from start to finish. Split distinct outcomes, keeping each useful on its own.
- **Task** — One agreed technical or operational result with a check for completion. Don't invent engineering subtasks to split a story by layer.
- **Bug** — Restore expected behavior for an observed failure. Record missing reproduction details honestly.
- **Spike** — Gather evidence for a bounded question. Separate any eventual implementation from the research.
- **Epic** — Group related tickets under a common goal. Honor an explicit request for just the epic, leaving the child list empty until agreed.

Cover each agreed outcome once. Keep the full scope of a general rule. Use examples to illustrate it, and give a case its own requirement only when it has distinct agreed behavior or constraints.

Assign each shared result to one ticket. Mark it as a prerequisite only for tickets that need that result, regardless of type. Put prerequisites first, then order independent work by value. Save other ideas for later.

### 3. Write the drafts

Follow `ticket-format` for the text, and `ticket-tracker` for the folder, file names, fields and links. Write an epic when there's more than one non-epic ticket, unless `epic=` gives an existing one. Number new files after any already in the folder. For a standalone ticket, include the problem and success measures in the appropriate sections of its template.

### 4. Check and return

Read the files back. Confirm that they follow the format, the type matches the agreed work, every link works and every agreed outcome is covered.

Return a numbered list with each ticket's type, title, a link to its file, a one-line summary and what it needs from each prerequisite. When tickets can proceed in parallel, say which ones and when. Add the questions for the team, those that block publishing first, and the ideas saved for later. Say that these are drafts and nothing was published.

## Change existing drafts

Keep the existing type and format by default. Only for an unpublished draft without a key, correct a misclassified type when the user confirms it. Use the corrected type's template or the team's applicable format. Report affected links and dependencies. Require fresh review, destination mapping checks and approval before publishing. Never change the type of a published or keyed ticket. Change only what was asked, plus whatever it makes wrong elsewhere: links, dependencies, the epic's child list, or work that moved between tickets. Keep the user's own edits to the files. Leave published tickets alone, and say so if a change needs one. For a proposal to change a published ticket, edit only the requested parts of the working copy. Preserve the baseline, unrelated content and any separate comment. Report additional affected work to the caller before expanding the scope. Leave the published ticket untouched.

Preserve an existing parent on every split or merge, including when only one new ticket remains. Only for a standalone set with no existing parent, if the set goes from one non-epic ticket to several, add an epic and move the shared problem and success measures into it. If it goes back to one, move them into the remaining ticket’s relevant sections and remove only an automatically added, unpublished draft epic without a key. Count every ticket this touches as changed.

Return each file you changed, what changed and why.

If a change adds or removes something from the agreed scope, stop and hand over before editing.
