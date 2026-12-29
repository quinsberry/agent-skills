# Commit and push

Read this only when the user explicitly asks for a commit or push.

## Check before delivery

- **Commit:** check for unrelated staged changes.
- **Push:** also confirm the current branch is `main`, identify the intended remote and check for outgoing commits.

Resolve conflicts before proceeding. If both actions were requested and only the push is blocked, explain why and ask whether to commit without it.

## Commit

1. Require an explicit commit request and a complete review. Check that nothing outside the reviewed change is staged. Stage only reviewed paths or hunks.
2. Compare the staged change with the review path by path, including file modes and contents. Stop on any mismatch. Record `git write-tree`. If other edits could affect the checks, verify the staged tree in isolation.
3. Follow `generate-commit-text` and pass its message, reviewed HEAD and tree ID to `git-commit` without `push`. Stop on hook failure or a committed tree different from the reviewed tree.

## Push

1. Fetch the approved remote's `main`. Confirm you are still on `main` and only reviewed commits from this run are above that remote tip, with no divergence. These can include earlier commits from this run.
2. Run `git push <remote> HEAD:refs/heads/main`. Never force-push. On failure report what remains local and how to resume.

## Delivery after the final report

**Push only:** never stage or commit. If the requested change has no commit to push, stop and explain that it remains local. If only part is committed and the intended version is unclear, ask which version to deliver.

**If a commit was requested for outstanding edits:**

1. Run [Check before delivery](#check-before-delivery) for what the user asked.
2. Confirm the branch, HEAD, original index and reviewed change still match the review. Reviewed edits they have since staged are expected. If the change moved, repeat affected verification and review. Require complete review coverage, evidence for every outcome and no unresolved findings.
3. Follow [Commit](#commit), then [Push](#push) if requested.

**If pushing existing commits, whether made by you or the user:**

1. Run only the push checks from [Check before delivery](#check-before-delivery).
2. Compare the outgoing commits with the reviewed changes:
   - **Exactly the reviewed changes:** continue.
   - **Other edits to this change:** verify and review the outgoing diff against the committed tip in isolation. Leave the working tree alone. Stop if fixes are needed or coverage or evidence is incomplete.
   - **Anything unrelated:** stop.
3. Leave staged and unstaged work untouched. Report any follow-up edits excluded from the push.
4. Follow [Push](#push).

Report the new Git state.
