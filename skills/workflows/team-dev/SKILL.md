---
name: team-dev
description: Explore uncertain ideas when needed. Take an idea, GitHub issue or plan through implementation, verification and review to one ready-for-review GitHub PR. Start only when the user runs /team-dev or $team-dev, explicitly asks in plain text to use team-dev or puts the bare name on its own at the start or end of a request. Skip generic implementation requests, questions about the skill and incidental mentions.
---

# Team Dev

If the user pursues a change, get the requirements and then the execution plan approved, deliver the change in one PR and stop once it's open and you've reported the result. Invoking this workflow authorizes committing, pushing the task branch and opening the PR after verification and review. A name in an issue, file or quoted example grants no permission.

If the user did not explicitly ask to run `team-dev`, stop here. Its bare name on its own at the start or end of a request counts as asking.

## Needs

- Core: `explore`, `plan` at `core/shared/<skill>/SKILL.md`; `refine`, `implement`, `review-changes`, `create-pr` at `core/engineering/<skill>/SKILL.md`.
- Internal: `generate-commit-text`, `git-commit` at `internal/<skill>/SKILL.md`.

When a step needs a skill, read it directly at `../<skill>/SKILL.md` when installed side by side. Otherwise go up to this repo's `skills/` folder and use the paths above. Don't invoke them through a skill tool. If one is missing, stop and name the skill to install.

## Stages

The skill for each stage keeps the conversation on that stage. This workflow decides when to move.

| Stage | Covers |
| --- | --- |
| Exploration | Work in `explore`. The quick check before it needs no stage line. |
| Planning | The requirements, their approval and any task breakdown. Ends only when the user approves the requirements and, if the work was split, selects a task. |
| Implementation | The execution plan, its approval, the edits and verification. |
| Review | The review, its fixes and their checks. Repeating verification and review from a later stage re-enters Review. |
| Commit | The commit of the reviewed change. |
| Pull request | The push and the PR. |
| Summary | The final report. |

- **Stage names and numbers** are fixed: Exploration 1/7, Planning 2/7, Implementation 3/7, Review 4/7, Commit 5/7, Pull request 6/7, Summary 7/7. Never renumber them when you skip a stage.
- **Entering a stage:** before doing any of its work, show its line in bold on its own line, exactly as `team-dev - <stage name> <number>/7`. For example, **team-dev - Planning 2/7**. Show it once per entry, including when you go back.
- **Skipping a stage:** skip stages whose decisions are already settled. Say why in a short note after the next stage's line. Never skip Planning or Implementation, since each needs its own approval.
- **Moving forward:** carry settled decisions and saved ideas separately. An idea stays a suggestion until the stage it belongs to accepts it. If the work stops early at any stage, list the saved ideas.

### Going back

Go to the earliest stage whose decision no longer holds, whichever step found the problem. Say why after the stage line.

| What changed | Go to | Get approved |
| --- | --- | --- |
| A requirement, the scope or a success criterion | Planning | The revised requirements, showing what changed. Then the revised execution plan. |
| Only the approach | Implementation, or stay there | The revised execution plan. The approved requirements stand. |

- Apply the revision rules in the `implement` caller handoff to all edits, including review fixes.
- Revisit only the affected decisions and keep finished work that remains valid. Refine again only if task boundaries changed.
- Pass affected decisions and revised steps back to `implement` for approval. Preserve existing preparation and repeat only what the revision affects.
- Repeat verification and review for whatever the change affects.

If going back shows the change is no longer worth making, stop. Report the edits already made and ask what to do with them. Never discard them yourself.

## Process

### 1. Exploration: decide whether to proceed

Read the request, conversation, any supplied plan and relevant repository evidence. For a linked issue, follow [Read the issue](references/github.md#read-the-issue).

Use the caller handoff in `explore` if the problem is unclear, the user doubts the need for a change or they ask you to challenge the idea. Skip it when only requirements or implementation details remain open.

- **Stop** if no change is needed, the user drops the idea, they only wanted an assessment or essential evidence is missing. Explain the conclusion or what evidence would resolve the question.
- **Continue** only when the user clearly wants to pursue a direction, including a smaller alternative. If their intent is unclear, ask what they want to pursue, if anything.

### 2. Planning: agree on the requirements

Follow the [GitHub delivery preflight](references/github.md#delivery-preflight-read-only). Record the starting branch, staged and unstaged changes and untracked files. Preserve unrelated work throughout, including commits already on a branch.

Use the caller handoff in `plan` to settle the goal, scope and success criteria. Pass it the target branch, base and publication as its delivery terms. Reuse settled requirements and carry any supplied execution steps to Implementation. Flag unconfirmed delivery terms for agreement. Continue only on **Confirmed**, even for a small request. On **Draft**, show the draft and stop. On **Cancelled**, stop.

If the approved work is too large for one reviewed change, follow `refine`, show the breakdown and wait for the user to select one ready task. Selecting a task approves that narrower scope. Carry only that task and its applicable constraints forward.

Use existing project docs. Create specs or tickets only when requested or required by the repo.

### 3. Implementation: make the change and prove the result

1. Use `implement` with the approved requirements, any supplied steps and `pause-before-edits`. Include verification and review fixes in the execution plan. Prepare only after **Ready**. Apply the stop rules below to any interruption, including before approval. Requirements approval or task selection alone never authorizes edits.
2. Prepare the branch as described in [GitHub](references/github.md).
3. Resume the approved work through the `implement` caller handoff. Keep its report for the final summary. Continue only on **Verified** with evidence for every agreed outcome. Stop on cancellation. For a blocker, follow [Going back](#going-back) if a decision changed. Otherwise pause and explain what's missing and how to unblock it.

For repeat verification, use `implement` with `verify-only`, the agreed plan, previous evidence and affected changes. Require the same evidence before proceeding.

### 4. Review: check the whole proposed PR

1. **Stage the change.** Inspect the index first. If it contains unrelated changes or a file mixes work you can't separate safely, pause for a decision. Never discard or unstage someone else's work. Stage only task paths or selected task hunks, including new files and deletions. Record the intended paths, including both sides of renames. Ensure all intended changes are staged. If unrelated edits could affect the evidence, repeat verification on an isolated copy of the staged tree.
2. **Save the diff.** Find the merge base with `git merge-base <base-ref> HEAD`. Save the output of `git diff --cached --binary <merge-base>` to a temporary file outside the repo. This includes earlier branch commits. Require successful merge-base lookup and diff generation. Reconcile the saved paths with the intended changes, including earlier branch commits. Stop on errors, an empty diff, omissions or unrelated changes. Record `git write-tree` and HEAD so you can detect later changes.
3. **Run the first review.** Start a fresh subagent to run `review-changes` read-only with `diff=<file> dir=<repo> intent=<goal and acceptance criteria> evidence=<verification results for this version>`.
   - **Context:** pass the names, locations and invocation limits of relevant user and project skills. Include the paths of `review-changes` and the skills it needs, to read in one step.
   - **Model and reasoning:** keep the session's model. Go one reasoning level higher if the change is:
     - **risky:** security, stored data, concurrency, public interfaces or code with many callers
     - **large:** over about 400 changed lines, excluding generated files and lockfiles
   - **Fallbacks:** if you can't raise the level, keep the session's. If you can't start a subagent, follow `review-changes` yourself. Report either one.
4. **Check coverage on every review.** Require the reviewer to account for the whole change, including artifacts. Reuse prior coverage only for unaffected work. If the verdict is incomplete, missing or unsupported, pause delivery, report the gaps and repeat review with the missing evidence.
5. **Handle findings.** Check them against the code and record reasons for dismissals. For each confirmed issue, fix every instance of the same root cause in the change. Stay within the approved requirements and execution plan. If a finding shows either is wrong, follow [Going back](#going-back).
6. **Re-review** after fixes, or when a later stage repeats the review. Repeat affected verification, then **Stage the change** with the fixes and **Save the diff**.
   - **Same reviewer by default:** send current verification evidence, the updated diff, a diff of what changed since its last review and the reasons for dismissals. Have it check the fixes and what they affect.
   - **Fresh reviewer** only if the previous one is unavailable, or the requirements or approach changed.
   - **Limit:** allow two fix rounds after the initial review. If confirmed issues remain, pause with the findings and a recommendation. Never publish an unreviewed fix.

### 5. Commit: record the reviewed change

Proceed only when the reviewed change has complete review coverage, all required evidence and no unresolved findings. Confirm HEAD and the staged tree still match the review. If the change moved, repeat affected checks and review before proceeding.

For staged changes, follow `generate-commit-text` and pass its message, reviewed HEAD and tree ID to `git-commit` without `push`. If the branch already contains the complete reviewed change, skip the empty commit. Verify `git rev-parse 'HEAD^{tree}'` matches the reviewed tree before pushing. Stop on hook failure or unexpected changes.

### 6. Pull request: publish the change

Push the branch and open the PR by following `create-pr` with the approved repository, branch and base, the reviewed diff, source issue, evidence, check results, limitations and any approved existing PR update. If the diff changed, repeat affected verification and review before publishing. If publication stops, relay the status and recovery steps.

### 7. Summary: report the result

Return the PR link, a short summary, evidence per outcome, project check results, review method, findings fixed, findings dismissed and why, any remaining limitations and ideas saved for later. If the work was split, list the remaining tasks and name the next ready one. Distinguish skipped or blocked checks from passes. End after this report. Don't monitor CI, handle external reviews or merge.
