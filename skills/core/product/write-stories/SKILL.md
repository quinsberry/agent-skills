---
name: write-stories
description: Split an agreed goal into ordered user stories and write each one as a draft ticket, with an epic when there's more than one. Start only by name (/write-stories or $write-stories).
disable-model-invocation: true
---

# Write Stories

Turn an agreed goal into draft tickets that a team can work from. Save them as files. Publish nothing.

## Inputs

All optional.

- `definition=<text or file>`: the agreed problem, users, goal, scope and success measures. Otherwise use the conversation.
- `folder=<path>`: where to save the drafts. Otherwise agree on one as `ticket-tracker` describes.
- `format=<text or file>`: the team's own format, if the user confirmed one.
- `epic=<path or key>`: an existing epic to add the stories to. Don't write another epic.
- `changes=<list>`: what to change in existing drafts, by path. See [Change existing drafts](#change-existing-drafts).

## Needs

- `ticket-format`: the templates and writing rules.
- `ticket-tracker`: where drafts go and how files are named and linked.
- `grill`: how to ask questions.
- `stage-boundaries`: how to stay on this stage's purpose.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Boundaries

Follow `stage-boundaries` throughout.

- **This stage settles** how the goal splits into stories, their order and what each ticket says.
- **Later stages settle** technical design, estimates and how developers divide the work.
- **Settled earlier**: the problem, users, goal, scope and success measures. If one is missing or contradictory in a way that needs more than a question or two, hand over. On its own, suggest `/plan` (Claude Code) or `$plan` (Codex).

## Process

### 1. Get the goal

Read the definition and any material it links to. Check that you know who has the problem, what should be different for them and what's out of scope. Use `grill` only for gaps that would change the split or the acceptance criteria.

Don't assume the user can read the code or answer technical questions. Record those as questions for the team.

### 2. Split it

Write one story when a single result covers the goal. Otherwise split by what a user can do or see:

- **Useful by itself.** Each story gives one kind of user something they'd notice, from start to finish. Don't split by technical layer, such as "build the API" and "build the page".
- **One main result.** Split a story that has several results, kinds of user or separate paths. Don't split so far that a piece is no use without the next one.
- **Smallest useful version first.** Then order by what depends on what, then by value to the user. A story never depends on a later one, and depends on an earlier one only if it truly can't start without it.
- **Complete, with nothing extra.** Every agreed outcome belongs to a story, and every story traces back to an agreed outcome. Save other ideas for later.

If work with no visible result has to happen first, include it only when the user or the team said so. Otherwise add a question for the team.

### 3. Write the drafts

Follow `ticket-format` for the text, and `ticket-tracker` for the folder, file names, fields and links. Write an epic when there's more than one story, unless `epic=` gives an existing one. Number new files after any already in the folder. For a single story, put the problem and success measures in its **Context**.

### 4. Check and return

Read the files back. Confirm that they follow the format, every link works and every agreed outcome is covered.

Return a numbered list with each ticket's title, a link to its file, a one-line summary and what it depends on. Add the questions for the team, those that block publishing first, and the ideas saved for later. Say that these are drafts and nothing was published.

## Change existing drafts

Change only what was asked, plus whatever it makes wrong elsewhere: links, dependencies, the epic's story list, or work that moved between tickets. Keep the user's own edits to the files. Leave published tickets alone, and say so if a change needs one. A proposed change to a published ticket counts as a draft, but the ticket itself stays as it is.

Preserve an existing parent on every split or merge, including when only one new story remains. Only for a standalone set with no existing parent, if the set goes from one story to several, add an epic and move the shared problem and success measures into it. If it goes back to one, move them into that story's **Context** and delete the draft epic. Count every ticket this touches as changed.

Return each file you changed, what changed and why.

If a change adds or removes something from the agreed scope, stop and hand over before editing.
