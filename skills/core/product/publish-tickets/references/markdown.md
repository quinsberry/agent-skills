# Publish as Markdown

The files stay where they are. Publishing marks them as ready.

## Prepare

Return the folder. Tell the user that publishing changes each file's status from `draft` to `to-do`, and that the files stay in this folder. Nothing else is set.

## Finished tickets

A file that's `to-do`, `in-progress` or `done` is finished. So is one with a `key`, because its ticket lives in another tracker. Leave both alone and say so. They don't need checking in any tracker. Return each file's status, and the saved link if it has a `key`.

## Write

For each approved file:

1. Change `status: draft` to `status: to-do`. Change nothing else.
2. Read the file back and confirm that the rest of it still matches the approved text.
3. Confirm that every relative link in it points to an existing file.
