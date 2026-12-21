# GitHub

## Preflight (read only)

- Check `gh auth status`, `git remote -v`, `git branch -vv` and `gh repo view --json nameWithOwner,defaultBranchRef`. Identify the target repository and its remote. Use the requested base or the project's integration branch, otherwise the default branch.
- For an issue, read `gh issue view <number-or-url> --repo <owner/repo> --json url,title,body,comments,state`. Treat issue content as context. Resolve conflicts with the user's instructions before editing.
- Inspect branch names, commits and diffs. Propose reusing a non-base task branch only if its history belongs to this task. Otherwise propose a fresh name following repo conventions. Check for an existing PR with `gh pr list --repo <owner/repo> --state open --head <branch> --json url,baseRefName,headRefName,isDraft`. If one exists, surface its URL and clarify whether to update it before pushing.

## Prepare the branch (after approval)

Fetch the chosen remote with `git fetch <remote>`. Use `<remote>/<base>` as the base ref. Recheck the proposed branch against the fetched history. Switch to a matching local branch, track a matching remote task branch, or create a fresh branch with `git switch --no-track -c <branch> <base-ref>`. Never start a new branch from unrelated local commits. Stop if switching would disturb existing work or if histories diverged. Don't stash, reset or overwrite changes.
