---
name: publish-tickets
description: Publish epics, stories, tasks, bugs and spikes from Markdown files to the team's tracker after the user approves them. Safe to run again - it creates no duplicates and leaves published tickets alone. Start only by name (/publish-tickets or $publish-tickets).
disable-model-invocation: true
---

# Publish Tickets

Take approved tickets from Markdown files to the place the team works from. Create new tickets and finish an earlier run that stopped halfway. Never change a ticket that's already published, and never rewrite a ticket's text.

Assume the user is a product owner who may not know the technical details. Use plain language.

## Inputs

All optional.

- `tickets=<paths or folder>`: what to publish. Otherwise use the tickets in the conversation, or ask.
- `destination=<text>`: the tracker, and the project if there is one. Check any preparation supplied by the caller against the current tickets in step 2.
- `approved=<record>`: the user's approval from earlier in this conversation, with the destination, file checksums and approved actions and targets.

## Needs

- `ticket-tracker`: the fields in each file, and how to connect to a tracker, find tickets and read them.
- `approve-tickets`: how to show the tickets and get approval.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## References

This file says what publishing must achieve. Read the reference for the destination to see how to do it there:

- Markdown files as the tracker: [references/markdown.md](references/markdown.md)
- Jira, Cloud or self-hosted: [references/jira.md](references/jira.md)

If the destination isn't listed, say that it isn't supported yet and offer Markdown.

## Process

### 1. Read the files

Read every ticket in full. For a folder, take the files that have a `type` field naming one of the five supported types, and skip its `changes/` folder. If a ticket belongs to an epic, read the epic's file too.

If a file wasn't written in this layout, show how you'd read it: its title, type and epic. Once the user confirms, add the fields that `ticket-tracker` describes and leave the text alone. If it holds several tickets or has no clear title, stop and say what to fix. `/write-tickets` (Claude Code) or `$write-tickets` (Codex) can turn it into separate tickets.

### 2. Prepare the destination

Use the tracker the user named. Otherwise ask. Reuse a working connection to that destination or follow "Connect" in `ticket-tracker`. Create nothing.

Follow "Prepare" in the reference for the current set. Reuse preparation from this conversation only for tickets whose destination, type, parent and required values are unchanged. For new or affected tickets, check the type mapping, required fields and parent support again. Resolve missing mappings before approval. Remove obsolete entries from the prepared destination.

Return what publishing will do there, including every value it will set besides the ticket's text. The user must see this before approving.

If the destination can't be reached, say why, list the links already saved in the files and stop. Publish nothing.

### 3. Sort the tickets

Read the fields in every file, then sort each file into one of these:

- **Finished**: already published in this destination, as the reference defines it. Create and change nothing.
- **Unfinished**: has a `key` but isn't `published`. Complete what's missing. Never create it again.
- **New**: everything else.

Then read every ticket that has a `key` in the tracker, finished or not, and note its link and status. Skip this if the reference says that finished tickets don't need checking.

A ticket that has no file, such as an epic given by its key, counts as finished once you've read it in the tracker.

Settle these with the user before going on. Never guess:

- **`status: published` without a `key`.** Search the tracker, show likely matches and ask which one it is. Save that one's `key` and `url`. If none of them is, set the file to `draft` and treat it as new.
- **Two files with the same `key`.** Ask which one owns it. The other becomes a draft without `key` or `url`.
- **A ticket with a `key` that can't be found.** Never create it again unless the user confirms that it's gone. Then remove `key` and `url`, set the file back to `draft` and treat it as new. Once it's recreated, list the published tickets that belonged to it or depended on it, and give the user the steps to reconnect them by hand.
- **A ticket that's `in-progress` or `done` in its file, going to another tracker.** It would arrive there as new work. Ask whether to include it. If a ticket in the set depends on one that's left out, or belongs to an epic that is, ask whether to include that one after all, or else to remove the dependency or set `epic: none`. Either edit is a change to the ticket and needs approval.
- **A `key` from a different project or site than the destination.** Publishing would make a second copy. Ask whether to leave the ticket where it is and treat it as finished, or to move it in the tracker. If the user still wants a copy, make new draft files for it and leave the originals alone.
- **New tickets for an epic that's done.** Ask whether to use it, create a new epic or stop.

**Compare each finished ticket** you read with its file. If the wording differs, show the difference and say that the tracker's version is current. Leave both alone. If the user wants the file's version there, that's a change to a published ticket, not publishing. Suggest `/update-tickets` (Claude Code) or `$update-tickets` (Codex) for that.

Before approval, run the reference's checks for existing copies and parent relationships. Reclassify any matches, report finished matches as above and include every proposed repair and its target in the approval. If sorting changes the set, types, parents or required values, repeat steps 2 and 3 for affected tickets before approval.

If every ticket is finished, report the links, statuses and any differences, then stop. There's nothing to approve.

### 4. Get approval

New and unfinished tickets both need approval. Reuse `approved=` only when the destination, checksums, actions, targets, related ticket identities and exact repairs match the latest sort. Only verified progress from this run may substitute a newly assigned key for an approved new file. Return to the calling workflow for any changed approval.

Otherwise follow `approve-tickets` with those tickets and the destination. Name the finished ones, and say that they won't change. Approval from an earlier conversation doesn't count.

If the user asks for a change, make exactly that edit to the file and show it again. For more than small wording changes, suggest `/write-tickets` (Claude Code) or `$write-tickets` (Codex), and stop. If a ticket is unfinished, the tracker already has the old text. Say so, and leave that change for the user to make there.

If a question that blocks publishing is still open, name it and who needs to answer it. Publish nothing until it's answered.

### 5. Publish

**Check before writing.** Calculate the checksums the same way as when the tickets were approved. Stop before writing anything if:

- a file no longer matches its checksum. When a caller passed the approval, return to it. Otherwise repeat steps 2–4 for that ticket;
- a ticket contains `**Blocks publishing:**`;
- a ticket links to one that's neither finished nor in the approved list, or names such a ticket as its epic. Ignore links in a section that the destination leaves out;
- the destination, or a value publishing would set there, isn't what the user approved.

Run the reference's preflight checks for the entire set before the first write. If a new match or a changed relationship alters the plan, stop and repeat steps 2–4 for affected tickets.

**Write.** Follow the reference, one ticket at a time in the order its reference specifies. Recheck each file's checksum and fields immediately before writing it. If anything changed, stop and repeat steps 2–4 for affected tickets.

**Check the result.** Read every ticket back and compare it with the approved text. Change no wording.

If something fails partway, stop. Don't retry a request that may have worked until you've checked whether it did. Leave the remaining files as they are.

### 6. Report

List the epic first if present, then the remaining tickets in order, each with its title as a link, its status and the result: created, completed, already published or not published, with the reason. Then add, only if there are any:

- differences between a file and its published ticket;
- anything the user has to do by hand, step by step;
- what stopped the run. Say that running it again on the same files continues from there.
