# GitHub

Uses the [`gh`](https://cli.github.com/) CLI, signed in. If `gh auth status` fails, stop and say to run `gh auth login`.

Get `{owner}`, `{repo}` and `{n}` from the PR URL, or from `gh pr view <ref> --json url`.

## Inline threads

All pages, as one JSON array of pages:

```sh
gh api graphql --paginate --slurp -F owner={owner} -F repo={repo} -F pr={n} -f query='
  query($owner:String!,$repo:String!,$pr:Int!,$endCursor:String){
    repository(owner:$owner,name:$repo){
      pullRequest(number:$pr){
        author{ login }
        reviewThreads(first:100, after:$endCursor){
          pageInfo{ hasNextPage endCursor }
          nodes{ id isResolved isOutdated path line originalLine diffSide
            comments(first:100){ totalCount
              nodes{ databaseId author{ login } body url createdAt } } }
        }
      }
    }
  }'
```

Mapping: `isResolved` → `resolved`, `isOutdated` → `outdated`, `originalLine` → `original_line`, `diffSide` → `side`, `databaseId` → comment `id`, `createdAt` → `created_at`, `pullRequest.author.login` → `pr_author`. Set `truncated` when `totalCount` is more than the comments returned.

## Review summaries

```sh
gh api repos/{owner}/{repo}/pulls/{n}/reviews --paginate
```

Mapping: `user.login` → `author`, `html_url` → `url`. Keep `id`, `state`, `body`.

## Conversation comments

```sh
gh api repos/{owner}/{repo}/issues/{n}/comments --paginate
```

Mapping: `user.login` → `author`, `html_url` → `url`. Keep `id`, `body`.
