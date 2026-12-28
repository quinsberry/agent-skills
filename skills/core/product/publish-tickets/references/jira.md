# Publish to Jira

How to create tickets in Jira and complete them. These steps come from documentation and **haven't been tested on a live Jira**. The first time a project is used, suggest trying it with a separate small ticket that has no epic. Never publish part of a set as a trial.

The steps say what must be true in Jira afterwards. Find out how to do it from the tools and pages in front of you, and never assume that a field, ticket type or link type exists.

## Prepare

Look up what this project needs. Create nothing.

- **What the connection can do.** Check whether it can create tickets, set their epic and link them. If it can create but not the rest, say so now. Being able to read doesn't prove that the user may create tickets. Say so if you can't tell.
- **Ticket types.** Look up what the project calls each type in this set. For any missing or ambiguous type, ask the user which available type to use. Check that each mapped type supports its intended parent. Show the mappings for approval and keep the original types in the files.
- **Required fields.** Look up what the project requires when creating each type. In a browser, open the create form, read it and close it without submitting.
  - Older self-hosted versions may require an **Epic Name**. Use the epic's title.
  - Ask the user about any other required field. Never invent a value.
- **How tickets join an epic.** Cloud usually uses the **Parent** field. Self-hosted versions often use an **Epic Link** field. Look up a field by its name, and ask if two have the same one.
- **How to show that one ticket blocks another.** Look up the link types. Usually it's **Blocks**, which reads "blocks" on one ticket and "is blocked by" on the other.

Don't set an assignee, sprint, priority, label or estimate unless the project requires it or the user asks.

Return the site, project, ticket types, connection (tools or browser) and every value you'll set besides the ticket's text. Include how the Jira ticket will differ from the file:

- the title goes in **Summary** and isn't repeated in the description;
- the fields at the top of the file are left out;
- links to other files become links to their Jira tickets;
- the epic's child list (**Tickets** or legacy **Stories**) is left out, because Jira lists an epic's tickets itself and the text would go out of date;
- "Depends on" also becomes a link between the tickets.

## Finished tickets

A file with a `key` and `status: published` is finished. Compare its mapped type and text with the ticket in Jira, allowing for the differences listed under [Prepare](#prepare).

If Jira can't be reached, return the saved links, say that you couldn't check them and publish nothing.

## Check for existing copies and parents before approval

Search the project for each new title. Show exact and near matches and ask which, if any, is the same ticket. Read a confirmed match, save its key and URL, and compare the mapped type, text, status, parent and dependencies with the draft.

- By default record the match as `published` and leave Jira alone. Show any differences. Confirming identity grants no permission to change the ticket.
- Only if the user identifies an interrupted creation may you mark the match `draft` with its key. Never infer this from matching text alone.
- With no confirmed match, keep the ticket new. Remember rejected matches for this run.

For every unfinished ticket, compare the live ticket with the intended result, allowing for the conversions above.

- If everything matches, verify it and mark the file published without writing to Jira, even if work has started.
- If the mapped type differs, work has started, wording differs or a relationship conflicts, show the differences. Offer to accept the live version as published and mark the file accordingly, or stop. Only after acceptance, say that any further changes need a separate ticket update.
- Otherwise show each missing parent, dependency or file link replacement for approval. Preserve existing relationships.

## Preflight

Repeat the search for new tickets and reread unfinished tickets. Stop for any unresolved match or change since approval. Repeat this check per ticket just before creation or repair, allowing only the changes already verified in this run.

## Write

Create the epic first if present, then the remaining tickets in dependency order. For each new ticket:

1. Convert the text to what this connection accepts, keeping headings, lists and checkboxes. If checkboxes aren't supported, use a plain list. Never change the wording.
2. Create it with the approved title, description, type and values. Set the epic now if you can.
3. Save `key` and `url` in the file **immediately**, before doing anything else. Set `status: draft` whatever it was, so that an interrupted run is recognised.

If the result is unknown, for example after a timeout or a page that didn't finish loading, search for the title and for the tickets this account created most recently. A new ticket can take a moment to show up in search, so look again before deciding that it isn't there. If you still can't tell, ask the user to check.

If Jira rejects a ticket, for example because of a required field, stop and show the message. A new value needs the user's approval. In a browser, stop if the page isn't what you expected. Don't click around to find a way.

## Complete

Once every ticket exists, do this for each new or unfinished one. First check what's already there, so that nothing is added twice. If work has started or anything conflicts, stop Jira writes and repeat the unfinished ticket checks above. For unfinished tickets apply only the missing repairs the user approved. If a ticket can't be found, stop and settle it as "Sort the tickets" in [SKILL.md](../SKILL.md#3-sort-the-tickets) describes.

1. Set its approved epic only if missing. Never replace a different parent.
2. Link it to each ticket it depends on.
3. Replace any remaining link to a file with the Jira ticket's link.
4. Read it back and confirm all of these:
   - the summary and description say what was approved. If they don't, show the difference and ask whether Jira's version stands. If it does, carry on. If not, give the user the text to paste in and check again;
   - the formatting is readable, with no raw markup;
   - the type matches the approved mapping and the epic is right;
   - this ticket says "is blocked by" the one it depends on, not the other way round. If the direction is wrong, replace the link you just made.
5. Set `status: published` in the file.

If a step can't be done, leave the file as `draft` with its key. Tell the user exactly what to do in Jira by hand. A later run checks it and finishes the file.
