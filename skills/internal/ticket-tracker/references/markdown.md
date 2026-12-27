# Markdown

The files are the tickets. There's no copy anywhere else.

## Connect

There's nothing to connect to. Return the folder.

## Find

Search the initiative folders beside the chosen one, plus any location the user names. Look for files whose first lines hold `type: epic` or `type: story`. Search those and nothing else, and skip any `changes/` folder. Don't scan a whole home directory. If there's no earlier folder to search, say so.

## Read

Read the file. Its status is the `status` field. If there isn't one, ask the user which status applies. A `## Comments` section at the very end holds dated notes. It isn't part of the ticket's text or format.

If it has a `key`, the ticket lives in another tracker. Read it there if you can. Otherwise say that the file may be out of date.
