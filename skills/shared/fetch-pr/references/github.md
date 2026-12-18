# GitHub

Uses the [`gh`](https://cli.github.com/) CLI, signed in. If `gh auth status` fails, stop and say to run `gh auth login`.

## Pin the PR

Metadata (drop `<ref>` to use the current branch's PR):

```sh
gh pr view <ref> --json number,url,title,body,author,state,headRefOid,headRefName,baseRefName,closingIssuesReferences
```

`repo` comes from the URL (`github.com/<owner>/<repo>/pull/<n>`). `sha` is `headRefOid`.

Diff:

```sh
gh pr diff <ref> > <tmp>/pr.diff
```

If that fails because the diff is too big, build the file from `gh api repos/{owner}/{repo}/pulls/{n}/files --paginate`, which returns a `patch` for each file.

Linked issue, when the body is thin: `gh issue view <n> --repo {owner}/{repo} --json title,body`.

## Read mode

Local clone. `<remote>` is the remote that points at the base repo (`git remote -v`):

```sh
git -C <dir> fetch <remote> pull/<n>/head
git -C <dir> rev-parse FETCH_HEAD   # must equal sha
```

Temp clone:

```sh
gh repo clone {owner}/{repo} <tmp> -- --depth=1 -q
git -C <tmp> fetch --depth=1 origin pull/<n>/head
```

## Edit mode

```sh
git -C <dir> status --porcelain     # must be empty
cd <dir> && gh pr checkout <n>      # handles fork PRs and sets the upstream
git -C <dir> status -sb             # "ahead" or "diverged" → stop
git -C <dir> rev-parse HEAD         # must equal sha
```

If `gh pr checkout` refuses because the local branch can't fast-forward, the branch has diverged: stop.
