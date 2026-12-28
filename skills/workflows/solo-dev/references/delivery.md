# Commit and push

Read this only when the user explicitly asks for a commit or push.

## Check before delivery

- **Commit:** check for unrelated staged changes.
- **Push:** also confirm the current branch is `main`, identify the intended remote and check for outgoing commits.

Resolve conflicts before proceeding. If only the push is blocked, explain why and ask whether to commit without it.

## Commit

1. Require that nothing outside the reviewed change is staged. Stage only reviewed paths or hunks.
2. Compare the staged change with the review path by path, including file modes and contents. Stop on any mismatch. Record `git write-tree`. If other edits could affect the checks, verify the staged tree in isolation.
3. Follow `generate-commit-text` and pass its message, reviewed HEAD and tree ID to `git-commit` without `push`. Stop on hook failure or a committed tree different from the reviewed tree.

## Push

1. Fetch the approved remote's `main`. Confirm you are still on `main` and only reviewed commits from this run are above that remote tip, with no divergence. These can include earlier commits from this run.
2. Run `git push <remote> HEAD:refs/heads/main`. Never force-push. On failure report what remains local and how to resume.

## Delivery after the final report

**If the reviewed change isn't committed yet:**

1. Run [Check before delivery](#check-before-delivery) for what the user asked.
2. Confirm the branch, HEAD, original index and reviewed change still match the review. Reviewed edits they have since staged are expected. If the change moved, repeat affected verification and review. Require evidence for every outcome and no unresolved findings.
3. Follow [Commit](#commit), then [Push](#push) if requested.

**If it's already committed, by you or the user, and they ask for a push:**

1. Run only the push checks from [Check before delivery](#check-before-delivery).
2. Compare the outgoing commits with the reviewed changes:
   - **Exactly the reviewed changes:** continue.
   - **Other edits to this change:** repeat affected verification and Review on the outgoing commits' diff. Continue only with evidence for every outcome and no unresolved findings.
   - **Anything unrelated:** stop.
3. Leave later uncommitted work alone, unless it's a follow-up edit to this change. In that case, review it as described under **More edits** in `SKILL.md`, then follow [Commit](#commit).
4. Follow [Push](#push).

Report the new Git state.
