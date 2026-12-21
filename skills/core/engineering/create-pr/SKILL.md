---
name: create-pr
description: Push the current branch's existing commits and open a ready-for-review GitHub PR. Start only by name (/create-pr or $create-pr).
disable-model-invocation: true
---

# Create PR

Publish the committed change and return the verified PR link. Running this skill authorizes pushing the task branch and opening a new PR without another prompt. A workflow can pass its publication approval and any agreed update to an existing PR.

## Inputs

Use the current branch. Accept an optional `base=<branch>`, target repository, issue, verification results and limitations from the request or caller. Keep any agreed branch, base and reviewed diff fixed.

## Process

1. Follow [GitHub](references/github.md) to identify the target and check for an open PR. Use the specified base, then the project's integration branch, then the repository's default. Ask if the target or scope is ambiguous.
2. If a PR exists, show its URL and ask before pushing or editing unless the user already approved that update for this PR. Include making a draft ready in the decision. Never silently retarget a PR. If the user declines, return the link and stop.
3. Inspect all branch commits and the full committed diff against the base. Exclude local edits from the PR and mention any left behind. Never stage, commit or switch branches. Stop on an empty diff or a mismatch with the caller's reviewed change.
4. Write a concise title following repository conventions. Use the repository's PR template when present. Otherwise explain the problem, what changed, checks and limitations. Link the source issue when known. Include supplied evidence for each outcome. Report only known results, distinguishing skipped, blocked and unknown checks from passes. Don't run extra checks. Omit secrets, sensitive logs and local-only paths.
5. Follow [GitHub](references/github.md) to publish and verify. Never force-push or bypass hooks. If publication fails, report what succeeded, the branch, any PR URL, the blocker and how to resume safely.

Return the verified URL, head commit, base and whether the PR was created or updated. Stop before CI monitoring, review handling or merge.
