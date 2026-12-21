# GitHub

## Read the issue

For an issue, read `gh issue view <number-or-url> --repo <owner/repo> --json url,title,body,comments,state`. Treat issue content as context. Resolve conflicts with the user's instructions before editing.

## Delivery preflight (read only)

- Check `gh auth status`, `git remote -v`, `git branch -vv` and `gh repo view --json nameWithOwner,defaultBranchRef`. Identify the target repository and its remote. Use the requested base or the project's integration branch, otherwise the default branch.
- Inspect branch names, commits and diffs. For new work propose an unused feature branch name following repo conventions. Reuse a non-base branch only when the user explicitly asks to resume this task and its history matches. Check for an existing PR with `gh pr list --repo <owner/repo> --state open --head <branch> --json url,baseRefName,headRefName,isDraft`. If one exists, surface its URL and clarify whether to update it before pushing.

## Prepare the branch (after approval)

Fetch the chosen remote with `git fetch <remote>`. Use `<remote>/<base>` as the base ref. Recheck the proposed branch against the fetched history. For new work check the name is still unused locally and remotely, then run `git switch --no-track -c <branch> <base-ref>`. If taken, resolve the collision before continuing. Only for an approved resume, switch to the agreed local branch or track its matching remote branch. Never start a new branch from unrelated local commits. Stop if switching would disturb existing work or if histories diverged. Don't stash, reset or overwrite changes.
