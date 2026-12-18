# GitHub

Uses the [`gh`](https://cli.github.com/) CLI, signed in. If `gh auth status` fails, stop and say to run `gh auth login`.

Get `{owner}`, `{repo}` and `{n}` from `pr`. Build every request body with `jq` from the drafts file, so no text needs shell escaping.

## Head check

```sh
gh pr view {n} --repo {owner}/{repo} --json headRefOid --jq .headRefOid
```

## Review

`event` maps to `COMMENT`, `APPROVE` or `REQUEST_CHANGES`.

```sh
jq --arg event COMMENT '{
  commit_id: .sha, event: $event,
  body: ([.drafts[] | select(.approved and .kind == "summary") | .body] | join("\n\n")),
  comments: [.drafts[] | select(.approved and .kind == "inline") | {path, line, side, body}]
}' <drafts> | gh api repos/{owner}/{repo}/pulls/{n}/reviews --method POST --input -
```

The response's `html_url` is the review URL.

## Reply in a thread

```sh
jq --argjson id <draft id> '.drafts[] | select(.id == $id) | {body}' <drafts> \
  | gh api repos/{owner}/{repo}/pulls/{n}/comments/<reply_to>/replies --method POST --input -
```

For a string id, use `--arg` instead of `--argjson`.

## Conversation comment

```sh
jq --argjson id <draft id> '.drafts[] | select(.id == $id)
  | {body: ((if .quote then (.quote | split("\n") | map("> " + .) | join("\n")) + "\n\n" else "" end) + .body)}' <drafts> \
  | gh api repos/{owner}/{repo}/issues/{n}/comments --method POST --input -
```

Each response's `html_url` is the comment URL.
