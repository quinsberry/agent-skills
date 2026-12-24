# Markdown

The files are the tickets. There's no copy anywhere else.

## Find

Search the initiative folders beside the chosen one, plus any location the user names. Look for files whose first lines hold `type: epic` or `type: story`. Search those and nothing else. Don't scan a whole home directory. If there's no earlier folder to search, say so.

## Read

Read the file. Its status is the `status` field.

## Publish

Tell the user this when describing the destination: publishing marks the files as ready, and they stay in this folder.

For each approved file:

1. Change `status: draft` to `status: to-do`. Change nothing else.
2. Read the file back and confirm that the rest of it still matches the approved text.
3. Confirm that every relative link in it points to an existing file.

A file that's already `to-do`, `in-progress` or `done` is published. Leave it alone.
