---
name: approve-tickets
description: Show draft tickets to the user, record which ones they approve, change or drop, and ask again only about tickets that changed or were affected. Publishes nothing. Read by other skills; not started on its own.
disable-model-invocation: true
user-invocable: false
---

# Approve Tickets

The approval gate before tickets reach a team. What the user approves is exactly what the caller may publish. This skill only shows tickets and records answers. The caller rewrites, reviews and publishes them.

## Inputs

- `tickets=<paths>`: the files in the set that need approval, the epic first if there is one. Leave out tickets that are already published. Required.
- `destination=<text>`: where the tickets go, what publishing does there and any values it sets besides the ticket's text. Required.
- `before=<paths>`: for proposed changes to published tickets, the file with each ticket's current text.
- `notes=<text>`: anything the user should know before deciding, such as review findings that remain.
- `approved=<record>`: the record this skill returned last time. Pass it on every round after the first.

## Process

### 1. Show

Start with the destination and what approval will do.

**First round.** List the whole set. Call the epic `E` and use the file number for each story. For each ticket show its title as a link to the file, a one-line summary, what it depends on and any open questions. If the set has three tickets or fewer, also show each one in full. Otherwise say that the user can read the files or ask to see any ticket here.

For a ticket with `before=`, always show what changes, with the text before and after, instead of the full text. Include a change of epic. For a proposed comment, show the comment in full and which ticket it goes on.

**Later rounds.** Before showing anything, compare every approved file with `approved` and look for affected tickets as [step 3](#3-check-the-approvals) describes. Any ticket that differs or is affected loses its approval. Then start with one line naming the tickets that are still approved. For each remaining ticket, show:

- what changed, with the text before and after;
- for a new ticket, its link and full text;
- for a ticket the user didn't mention, which change affected it and how.

Put `notes` next to the tickets they concern. Record a checksum of each file as you show it, and keep a copy outside the ticket folder to compare against. Leave out the `status`, `key` and `url` fields at the top, because publishing changes them and that doesn't affect what the user approved:

```bash
awk '/^---$/{f++} !(f==1 && /^(status|key|url):/)' "<file>" | shasum -a 256
```

### 2. Ask

Ask the user to approve, change or drop each ticket, or the whole set. Say that one reply can cover several, such as `2: drop the export option. 4: split out mobile. Rest approved.` Then wait.

- **Approve** covers only the tickets named, or every ticket not mentioned when the user says "the rest" or "all".
- **Change** means the user described an edit or edited the file themselves.
- **Drop** removes the ticket from the set.
- **A question** gets an answer. It never counts as approval.
- **Silence** about a ticket leaves it open.

### 3. Check the approvals

Compare each file with the checksum from when it was shown. If it differs, someone edited it since, and the user hasn't approved that text here. List it under **changes** as their own edit, so it's reviewed and shown again.

An approval lasts until the ticket's own text changes or a change elsewhere alters what the ticket promises. Look for affected tickets after every change or drop:

- the ticket depends on one that was changed, split or dropped;
- work moved into it or out of it;
- the epic's goal or scope changed.

If the destination changes, every approval is lost. Show the new destination and ask again. The unchanged tickets don't need to be shown in full.

One exception: updating the epic's **Stories** list, or a link to a renamed ticket, to match what the user just decided needs no new approval. Tell the user you did it and update the checksum.

### 4. Return

Return a record with:

- **approved**: the destination, then each path and its checksum;
- **changes**: each path and what the user asked for or edited;
- **affected**: each path that lost its approval, and why;
- **dropped**: each path.

If anything is left under **changes** or **affected**, or a ticket is still open, the set isn't approved. The caller makes the changes and runs this skill again. The set is approved once every ticket is approved or dropped, and no further confirmation is needed. If the user stops, say that nothing will be published.
