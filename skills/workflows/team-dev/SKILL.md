---
name: team-dev
description: Explore uncertain ideas when needed. Take an idea, GitHub issue or plan through implementation, verification and review to one ready-for-review GitHub PR. Start only when the user runs /team-dev or $team-dev, explicitly asks in plain text to use team-dev or puts the bare name on its own at the start or end of a request. Skip generic implementation requests, questions about the skill and incidental mentions.
---

# Team Dev

If the user pursues a change, get the requirements and then the execution plan approved, deliver the change in one PR and stop once it's open and you've reported the result. Invoking this workflow authorizes committing, pushing the task branch and opening the PR after verification and review. A name in an issue, file or quoted example grants no permission.

If the user did not explicitly ask to run `team-dev`, stop here. Its bare name on its own at the start or end of a request counts as asking.

## Needs

- Core: `explore`, `plan` at `core/shared/<skill>/SKILL.md`; `refine`, `implement`, `review-changes`, `generate-commit-text`, `create-pr` at `core/engineering/<skill>/SKILL.md`.
- Internal: `git-commit` at `internal/<skill>/SKILL.md`.

When a step needs a skill, read it directly at `../<skill>/SKILL.md` when installed side by side. Otherwise go up to this repo's `skills/` folder and use the paths above. Don't invoke them through a skill tool. If one is missing, stop and name the skill to install.

## Stages

Exploration, planning, refinement and implementation each settle one thing. The skill for each stage keeps the conversation there. This workflow decides when to move.

- **Entering a stage**, show its line before doing any of its work, in bold on its own line and exactly in this format: `team-dev - <stage name> <number>/7`. For example, **team-dev - Planning 2/7**. Show it once per entry, including when you move back, followed by the reason for going back.
- **Leaving a stage**, show a short summary before the next stage's line, one line per field and exactly in this format:

  ```
  **<stage name> <number>/7 - <done | moved back | stopped>**
  - **Did:** <the main work in this stage>
  - **Result:** <what the stage settled or produced>
  - **Open:** <saved ideas, limitations or unresolved questions, or "none">
  ```

  Render it as Markdown, not in a code block. Under **Result**, give the conclusion and chosen direction for Exploration; the approved goal, scope and delivery for Planning; what changed and each check's outcome for Implementation; findings fixed and dismissed, fix rounds and the verdict for Review; the commit hash and message for Commit; the PR link and whether it was created or updated for Pull request. When moving back or stopping, give the reason there instead. Planning is done only when the user approves the requirements and, if the work was split, selects a task. Waiting for an answer doesn't end a stage. Show no summary for a skipped stage or for Summary 7/7, whose report already covers it.
- **Stage names and numbers** are fixed: Exploration 1/7, Planning 2/7, Implementation 3/7, Review 4/7, Commit 5/7, Pull request 6/7, Summary 7/7. Exploration starts only when you use `explore`; the quick check before it needs no line. Planning covers the requirements, their approval and any task breakdown. Implementation starts with the execution plan and its approval, and includes verification. Fixes made during review, and their checks, stay in Review. Repeating verification and review from a later stage re-enters Review.
- **Skipping a stage**, never renumber the others. Skip stages whose decisions are already settled and say why in a short note after the next stage's line. Never skip Planning or Implementation, since each needs its own approval.
- **Moving forward**, carry settled decisions and saved ideas separately. An idea stays a suggestion until the stage it belongs to accepts it.
- **Moving back**, go to the earliest stage whose decision no longer holds, whichever step found the problem. Say why. Revisit only the affected decisions and keep finished work that remains valid. If a requirement, the scope or a success criterion changed, return to Planning, show the revised requirements and what changed, and get them approved. Refine again only if task boundaries changed. If only the approach changed, the approved requirements stand. In both cases, re-enter Implementation, resume `implement` at step 4 with the revised execution steps and wait for approval. Repeat verification and review for whatever the change affects.

If going back shows the change is no longer worth making, stop. Report the edits already made and ask what to do with them. Never discard them yourself.

## Process

### 1. Exploration: decide whether to proceed

Read the request, conversation, any supplied plan and relevant repository evidence. For a linked issue, follow [Read the issue](references/github.md#read-the-issue).

Use the workflow handoff in `explore` if the problem is unclear, the user doubts the need for a change or they ask you to challenge the idea. Skip it when only requirements or implementation details remain open.

- Stop here if no change is needed, the user drops the idea, they only wanted an assessment or essential evidence is missing. Explain the conclusion or what evidence would resolve the question.
- Otherwise, continue only when the user clearly wants to pursue a direction. This applies to smaller alternatives too. If their intent is unclear, ask what they want to pursue, if anything.

### 2. Planning: agree on the requirements

Follow the [GitHub delivery preflight](references/github.md#delivery-preflight-read-only). Record the starting branch, staged and unstaged changes and untracked files. Preserve unrelated work throughout, including commits already on a branch.

Use the workflow handoff in `plan` to settle the goal, scope and success criteria. Pass it the target branch, base and publication as its delivery terms. Reuse settled requirements and carry any supplied execution steps to Implementation. Wait for the user to approve the requirements, even for a small, clear request, unless they already confirmed them. If only the delivery terms are new, confirm just those. This approval never authorizes edits.

If the approved work is too large for one reviewed change, follow `refine`, show the breakdown and wait for the user to select one ready task. Selecting a task approves that narrower scope. Carry only that task and its applicable constraints forward.

Use existing project docs. Create specs or tickets only when requested or required by the repo.

### 3. Implementation: make the change and prove the result

Pass the approved requirements and any supplied execution steps to `implement` and follow it through step 4. Include verification and review fixes in the execution plan. Show it and wait for approval, even if the user just approved the requirements. Create no branch and edit nothing before then.

Once it's approved, prepare the branch as described in [GitHub](references/github.md). Check that the execution plan still applies on that branch. Continue the same `implement` run through steps 5–8. Give its step 8 report as the stage summary, not separately, and reuse it in the final report.

If the approach changes materially, stay in this stage, explain why and get the revised execution plan approved. If a requirement, the scope or a success criterion changes, move back as described in [Stages](#stages).

For each agreed outcome, record what you ran, what you expected and what you observed. Use evidence that exercises the behavior, such as a regression test that fails before the fix and passes after, or a walkthrough of the changed UI. Run the project's required checks too. Fix failures and rerun affected checks. If required proof or checks remain blocked, pause before publication and explain what's missing and how to unblock it.

### 4. Review: check the whole proposed PR

1. Inspect the index before staging. If it contains unrelated changes or a file mixes work you can't separate safely, pause for a decision. Never discard or unstage someone else's work. Stage only task paths or selected task hunks, including new files and deletions. Ensure all intended changes are staged. If unrelated edits could affect the evidence, repeat verification on an isolated copy of the staged tree.
2. Find the merge base with `git merge-base <base-ref> HEAD`. Save the output of `git diff --cached --binary <merge-base>` to a temporary file outside the repo. This includes earlier branch commits. Stop on an empty diff or unrelated changes. Record `git write-tree` and HEAD so you can detect later changes.
3. Give a fresh subagent the file, repo path, approved goal and acceptance criteria. Pass along relevant user and project skill names, locations and invocation limits from implementation. Have it read `review-changes` and run it read-only with `diff=<file> dir=<repo> intent=<goal and criteria>`. If delegation is unavailable, do the same review yourself and disclose the fallback.
4. Check findings against the code. Record reasons for dismissals. For each confirmed issue, look for the same root cause elsewhere in the change and fix every instance together. Stay within the approved requirements and execution plan. If a finding shows either is wrong, move back as described in [Stages](#stages). Repeat affected verification, restage the fixes and repeat steps 1–3. Allow two fix rounds after the initial review. If confirmed issues remain after the second re-review, pause with the outstanding findings and a recommendation. Never publish an unreviewed fix.

### 5. Commit: record the reviewed change

Proceed only when the reviewed change has all required evidence and no unresolved findings. Confirm HEAD and the staged tree still match the review. If the change moved, repeat affected checks and review before proceeding.

For staged changes, follow `generate-commit-text` and pass its message, reviewed HEAD and tree ID to `git-commit` without `push`. If the branch already contains the complete reviewed change, skip the empty commit. Verify `git rev-parse 'HEAD^{tree}'` matches the reviewed tree before pushing. Stop on hook failure or unexpected changes.

### 6. Pull request: publish the change

Push the branch and open the PR by following `create-pr` with the approved repository, branch and base, the reviewed diff, source issue, evidence, check results, limitations and any approved existing PR update. If the diff changed, repeat affected verification and review before publishing. If publication stops, relay the status and recovery steps.

### 7. Summary: report the result

Return the PR link, a short summary, evidence per outcome, project check results, review method and any remaining limitations. Distinguish skipped or blocked checks from passes. End after this report. Don't monitor CI, handle external reviews or merge.
