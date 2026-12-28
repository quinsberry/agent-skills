---
name: ticket-format
description: The fixed templates and writing rules for epics, stories, tasks, bugs and spikes. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

# Ticket Format

Read the reference for each type in the set. Use its template for drafting and its guidance for review.

- Epic — [references/epic.md](references/epic.md)
- Story or task — [references/story-task.md](references/story-task.md)
- Bug — [references/bug.md](references/bug.md)
- Spike — [references/spike.md](references/spike.md)

## Structure

- Keep every section, in this order and with these exact headings. Never add, rename, merge or drop one.
- Write `None` in a section that has nothing to say.
- Replace every `<placeholder>`. None may remain in a finished ticket.
- If the user confirms that their team requires a different format, use that one for the types it covers. Preserve existing formats on edits.

## Title

The `#` line is the ticket's title. It's required.

- Name the outcome, defect or question in ten words or fewer, such as "Export filtered orders as CSV".
- Leave out "As a…", ticket numbers, and type prefixes.
- Give each ticket a title that can't be mistaken for another one in the set.

## Writing rules

- **Stand alone.** Someone who missed every conversation can understand the ticket. Don't write "as discussed".
- **Keep relevant details.** Cut text that adds nothing to the reader’s understanding of the problem or what to do, check or decide. Keep explicit exclusions and compatibility guarantees that define the scope.
- **Make criteria checkable.** Each one describes a single result that someone can see and answer yes or no to. Replace words like "fast", "easy" and "properly" with what they mean here. Cover what happens when things go wrong if the user would notice.
- **Describe results, not the build.** Keep technical details needed to identify the work, reproduce a failure or specify evidence. Leave out unsolicited design choices and estimates.
- **Never invent facts.** Use numbers, quotes, dates and names only when someone supplied them or you checked them. Write "not measured yet" when a current value is unknown.
- **Turn technical unknowns into questions.** Don't guess whether something is possible. Put it under **Questions for the team**. A spike’s own research question belongs in **Question**. If an unknown could change the scope of the ticket itself, write it as `- **Blocks publishing:** <question>`. Once it's answered, remove the question and put the answer where it belongs in the ticket.
