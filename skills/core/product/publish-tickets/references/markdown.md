# Publish as Markdown

The files stay where they are. Publishing marks them as ready.

## Prepare

Return the folder. Tell the user that publishing changes each file's status from `draft` to `to-do`, and that the files stay in this folder. Nothing else is set.

## Finished tickets

A file that's `to-do`, `in-progress` or `done` is finished. So is one with a `key`, because its ticket lives in another tracker. Leave both alone and say so. They don't need checking in any tracker. Return each file's status, and the saved link if it has a `key`.

## Check for existing copies and parents before approval

A file is its own identity. For a new ticket under a live Markdown epic, a caller that updates published tickets includes any list edit as a separate proposed change. When publishing on its own, leave the live epic alone and tell the user how to request the list update.

## Preflight

Check every relative link in every draft, including links to supporting documents. Confirm each target exists and each draft still matches its approved text before promoting any file. Stop on any failure and leave all drafts unchanged.

## Write

Publish and verify tickets in dependency order first. Promote a draft epic last, after checking every listed ticket is published. For each approved file:

1. Recheck the file's links and approved text immediately before writing. Stop on any failure. Change `status: draft` to `status: to-do`. Change nothing else.
2. Read the file back and confirm that the rest of it still matches the approved text.
