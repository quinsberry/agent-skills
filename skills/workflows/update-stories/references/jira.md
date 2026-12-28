# Change Jira tickets

How to edit a ticket or add a comment in Jira. These steps come from documentation and **haven't been tested on a live Jira**. Tell the user so at Gate 2.

Work from the tools and pages in front of you, and never assume that a field or link type exists. Check during Impact that the connection can edit tickets and add comments, without trying it on a ticket. If it can't do one of them, tell the user then. Do that part in the browser if there is one. Otherwise give them the text and the steps.

## Edit

Change only what was approved. Every other field, attachment, link and comment stays as it is.

1. **Check that nothing would be lost.** A description can hold images, mentions, panels, tables or macros that don't survive being replaced as plain text. If this one does, and the connection can't keep them, don't replace the description. Give the user the exact changes to make by hand.
2. **Summary.** Update it only if the title changed. Never repeat the title in the description.
3. **Description.** Replace the changed text, in the form this connection accepts, keeping headings, lists and checkboxes. If the ticket's checkboxes are ticked, keep them ticked. Never change the wording. Links to ticket files become links to their Jira tickets.
4. **Links and epic.** If the approved change adds or removes a dependency, or moves the ticket to another epic, change that too. Remove only links that the approved change names. Look up the link types. After adding one, confirm that this ticket says "is blocked by" the one it depends on, not the other way round.
5. **Read it back.** Confirm the approved wording, readable formatting and that everything else is still there.
6. **Update its file**, if there is one: replace the text with the approved text. Keep unrelated fields and any existing child ticket list. After a verified move, update the ticket's `epic` field to the new local path, key or `none`. Remove its entry from the former epic's local record and add it once to the new one's, where those records exist. Never edit live epic descriptions to maintain these lists. The file is only a record, so if this step fails, the change in Jira still counts.

In a browser, stop before saving if the page isn't what you expected or shows a change you didn't make. Don't click around to find a way.

If Jira rejects the edit, stop and show the message. If the result is unknown, for example after a timeout, read the ticket before trying again.

## Comment

1. Read the ticket's comments. If the same comment is already there, don't add it again.
2. Add the approved comment. Links to ticket files become links to their Jira tickets. Mention people only if the approved text does.
3. Read it back. Confirm that it appears once and that the description hasn't changed.

If the result is unknown, look for the comment before trying again.
