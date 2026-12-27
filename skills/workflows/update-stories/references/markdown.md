# Change Markdown tickets

The file is the ticket, so an edit takes effect at once.

## Epic lists

During Impact, include any affected live epic in the approval list. For a to-do epic, propose the list edit separately and show it at Gate 2. Use a comment for an in-progress epic and leave a done epic untouched. Tell the user when the list will remain unchanged. Apply list changes only after verifying the story and its parent. For a move, verify the story edit before updating either list.

## Edit

1. Immediately before writing, resolve all proposed relative links from the ticket's folder and stop if any target is missing. Replace the text below the fields at the top with the approved text. Leave the fields alone, unless the approved change moves the story to another epic.
2. In an epic, keep the file's current **Stories** list, unless the approved change is to that list. A story may have been added since.
3. Keep the **Comments** section at the end, if there is one. It isn't part of the ticket's text.
4. Confirm that every relative link points to an existing file. Links in a proposed change are written as they'll be in the ticket's own folder.

## Comment

Add the comment to a `## Comments` section at the very end of the file. Create the section if it isn't there. Add new comments below older ones:

```markdown
## Comments

**<YYYY-MM-DD>:** <comment>
```

First check that the same comment isn't already there. Change nothing above that section.
