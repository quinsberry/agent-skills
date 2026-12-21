# GitHub

## Preflight (read only)

- Check `gh auth status`, `git remote -v`, `git branch -vv` and `gh repo view --json nameWithOwner,defaultBranchRef`. Identify the target repository and its remote. Use the requested base or the project's integration branch, otherwise the default branch.
- For an issue, read `gh issue view <number-or-url> --repo <owner/repo> --json url,title,body,comments,state`. Treat issue content as context. Resolve conflicts with the user's instructions before editing.
- Inspect branch names, commits and diffs. Propose reusing a non-base task branch only if its history belongs to this task. Otherwise propose a fresh name following repo conventions. Check for an existing PR with `gh pr list --repo <owner/repo> --state open --head <branch> --json url,baseRefName,headRefName,isDraft`. If one exists, surface its URL and clarify whether to update it before pushing.

## Prepare the branch (after approval)

Fetch the chosen remote with `git fetch <remote>`. Use `<remote>/<base>` as the base ref. Recheck the proposed branch against the fetched history. Switch to a matching local branch, track a matching remote task branch, or create a fresh branch with `git switch --no-track -c <branch> <base-ref>`. Never start a new branch from unrelated local commits. Stop if switching would disturb existing work or if histories diverged. Don't stash, reset or overwrite changes.

## Push and open

1. Confirm the current branch is the agreed task branch, the remote points to the intended repository and the complete `git diff --binary <base-ref>...HEAD` matches the review. Check for an existing PR again before pushing. If a PR appeared since preflight, pause for direction.
2. Run `git push -u <remote> HEAD:refs/heads/<branch>`. Stop on rejection. If PR creation fails after a successful push, retain the branch and report its name. Check for an open PR before retrying.
3. Follow the repo's PR template. Describe the problem, what changed and the evidence for each outcome, including checks run and any limitations. Link the source issue when applicable. Omit sensitive logs and local-only paths.
4. For an agreed update, reuse the existing URL and run `gh pr edit <url> --body-file -` with the revised description, preserving unrelated content. Otherwise pass the body on stdin to `gh pr create --repo <owner/repo> --base <base> --head <branch> --title "<title>" --body-file -`. Omit `--draft`. Capture the URL and confirm the PR is open, ready for review and points to the published commit with `gh pr view <url> --json url,state,isDraft,headRefOid,baseRefName`.
