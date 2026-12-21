# GitHub

## Identify the target

- Check `gh auth status`, `git remote -v`, `git branch -vv` and `git status --short --branch`. Confirm the push remote and target repository. Use `gh repo view <owner/repo> --json nameWithOwner,defaultBranchRef` for the target. Stop on detached HEAD or when the source is the target base branch.
- Record `git rev-parse HEAD`. Fetch the base with `git fetch <base-remote> refs/heads/<base>` and record `git rev-parse FETCH_HEAD` as the base commit. Inspect `git log --oneline <base-commit>..<head-commit>` and `git diff --binary <base-commit>...<head-commit>`. Compare the latter with any supplied review diff.
- Check `gh pr list --repo <owner/repo> --state open --head <branch> --json url,headRepositoryOwner,headRepository,headRefName,baseRefName,isDraft`. Match the source repository as well as the branch. Resolve multiple matches or a different base with the user. A failed lookup isn't evidence that no PR exists.

## Publish and verify

1. Recheck the branch, HEAD, push destination, base tip and open PR before pushing. If anything changed, repeat the affected inspection and approval steps. Stop if a caller's review no longer applies.
2. Run `git push -u <push-remote> HEAD:refs/heads/<branch>`. Stop on rejection. Recheck for an open PR after pushing. If one appeared, ask before editing. If an approved PR disappeared, pause.
3. For a new PR, pass the body on stdin to `gh pr create --repo <owner/repo> --base <base> --head <head> --title "<title>" --body-file -`. Use the branch as the head, or `<fork-owner>:<branch>` for a fork. Omit `--draft` and capture the URL. Pass generated text as data, never as shell code.
4. For an approved update, read `gh pr view <url> --json body,title`. Preserve unrelated content and apply only agreed edits with `gh pr edit <url> --body-file -`. For an approved draft conversion, run `gh pr ready <url>`.
5. Run `gh pr view <url> --json url,state,isDraft,headRefOid,headRefName,baseRefName`. Require an open, non-draft PR with the intended base, branch and exact recorded head commit. If creation or verification fails, retain the pushed branch and look up the PR before retrying.
