---
name: ticket-format
description: The fixed templates and writing rules for epics and stories. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

# Ticket Format

Every epic and story uses the templates below, so tickets written weeks apart still look the same.

## Structure

- Keep every section, in this order and with these exact headings. Never add, rename, merge or drop one.
- Write `None` in a section that has nothing to say.
- Replace every `<placeholder>`. None may remain in a finished ticket.
- If the user confirms that their team requires a different format, use that one for every ticket in the run instead. Never mix the two.

## Title

The `#` line is the ticket's title. It's required.

- Name the result for the user in ten words or fewer, such as "Export filtered orders as CSV".
- Leave out "As a…", ticket numbers, type prefixes and technical tasks.
- Give each ticket a title that can't be mistaken for another one in the set.

## Story

```markdown
# <Title>

**Story:** As a <who>, I want <what>, so that <why>.

## Context

<The problem and the facts needed to understand it>

## Acceptance criteria

- [ ] <Result anyone can check>

## Out of scope

- <What this story leaves out>

## Depends on

- <Link to a ticket that must be finished first>

## Questions for the team

- <Technical unknown>
```

## Epic

```markdown
# <Title>

## Problem

<What goes wrong today, with the evidence for it>

## Who it affects

- <Kind of user, and how the problem shows up for them>

## Goal

<What will be different once this is done>

## Success measures

- <Observable result, with its current value and target if known>

## Scope

- <What the epic includes>

## Out of scope

- <What it leaves out>

## Stories

1. <Link to a story, in the order to work on them>

## Questions for the team

- <Technical unknown that affects several stories>
```

## Writing rules

- **Stand alone.** Someone who missed every conversation can understand the ticket. Don't write "as discussed".
- **Name a real user.** "As a user" is only right when it applies to everyone. "As a developer" or "as the system" usually means the ticket describes a task, not a story.
- **Make criteria checkable.** Each one describes a single result that someone can see and answer yes or no to. Replace words like "fast", "easy" and "properly" with what they mean here. Cover what happens when things go wrong if the user would notice.
- **Describe results, not the build.** Leave out designs, file names, technologies and estimates, unless the user set one as a requirement.
- **Never invent facts.** Use numbers, quotes, dates and names only when someone supplied them or you checked them. Write "not measured yet" when a current value is unknown.
- **Turn technical unknowns into questions.** Don't guess whether something is possible. Put it under **Questions for the team**. If the answer could change the scope, write it as `- **Blocks publishing:** <question>`. Once it's answered, remove the question and put the answer where it belongs in the ticket.
