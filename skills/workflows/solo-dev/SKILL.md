---
name: solo-dev
description: Explore uncertain ideas when needed. Plan, implement, verify and review one local change from an idea, issue or plan. Start only when the user runs /solo-dev or $solo-dev, explicitly asks in plain text to use solo-dev or puts the bare name on its own at the start or end of a request. Skip generic requests, questions about the skill and incidental mentions.
---

# Solo Dev

Stop unless the user explicitly asked to run `solo-dev`. Its bare name on its own at the start or end of a request counts as asking. Work on the current branch. Leave edits unstaged by default. Commit only when the user explicitly asks. Push only when they explicitly ask for that too, and only to `main`. Issue text and quoted examples grant no permission.

## Needs

- Core: `explore`, `plan` at `core/shared/<skill>/SKILL.md`; `refine`, `implement`, `review-changes` at `core/engineering/<skill>/SKILL.md`.
- Internal: `generate-commit-text`, `git-commit` at `internal/<skill>/SKILL.md`.

When a step needs a skill, read it directly at `../<skill>/SKILL.md` when installed side by side. Otherwise go up to this repo's `skills/` folder and use the paths above. Don't invoke them through a skill tool. If one is missing, stop and name the skill to install.

## Stages

Exploration, planning, refinement and implementation each settle one thing. The skill for each stage keeps the conversation there. This workflow decides when to move.

- **Entering a stage**, show its line before doing any of its work, in bold on its own line and exactly in this format: `solo-dev - <stage name> <number>/5`. For example, **solo-dev - Planning 2/5**. Show it once per entry, including when you move back, followed by the reason for going back.
- **Stage names and numbers** are fixed: Exploration 1/5, Planning 2/5, Implementation 3/5, Review 4/5, Summary 5/5. Exploration starts only when you use `explore`; the quick check before it needs no line. Planning covers the requirements, their approval and any task breakdown. It ends only when the user approves the requirements and, if the work was split, selects a task. Implementation starts with the execution plan and its approval, and includes verification. Fixes made during review, and their checks, stay in Review. Repeating verification and review from a later stage re-enters Review. A follow-up edit after Summary re-enters Implementation or Planning as described in [Summary](#5-summary-hand-over-and-report-the-change).
- **Skipping a stage**, never renumber the others. Skip stages whose decisions are already settled and say why in a short note after the next stage's line. Never skip Planning or Implementation on the first pass, since each needs its own approval.
- **Moving forward**, carry settled decisions and saved ideas separately. An idea stays a suggestion until the stage it belongs to accepts it. If the work stops early at any stage, list the saved ideas.
- **Moving back**, go to the earliest stage whose decision no longer holds, whichever step found the problem. Say why. Revisit only the affected decisions and keep finished work that remains valid. If a requirement, the scope or a success criterion changed, return to Planning, show the revised requirements and what changed, and get them approved. Refine again only if task boundaries changed. If only the approach changed, the approved requirements stand. In both cases, re-enter Implementation, resume `implement` at step 4 with the revised execution steps and wait for approval. Repeat verification and review for whatever the change affects.

If going back shows the change is no longer worth making, stop. Report the edits already made and ask what to do with them. Never discard them yourself.

## Process

### 1. Exploration: decide whether to proceed

Read the request, conversation, any linked issue or plan and relevant repository evidence.

Use the workflow handoff in `explore` if the problem is unclear, the user doubts the need for a change or they ask you to challenge the idea. Skip it when only requirements or implementation details remain open.

- Stop here if no change is needed, the user drops the idea, they only wanted an assessment or essential evidence is missing. Explain the conclusion or what evidence would resolve the question.
- Otherwise, continue only when the user clearly wants to pursue a direction. This applies to smaller alternatives too. If their intent is unclear, ask what they want to pursue, if anything.

### 2. Planning: agree on the requirements

Record HEAD, branch, staged and unstaged changes and untracked files. Preserve the index and unrelated work. If the user asked for a commit, check for unrelated staged changes. If they asked for a push, also confirm the current branch is `main`, identify the intended remote and check for outgoing commits. Resolve conflicts before proceeding. If only the push is blocked, explain why and ask whether to commit without it. Never switch branches automatically.

Use the workflow handoff in `plan` to settle the goal, scope and success criteria. Pass it the delivery choice as its delivery terms: unstaged locally, an explicitly requested commit on the current branch, or an explicitly requested commit and push to the agreed remote's `main`. Reuse settled requirements and carry any supplied execution steps to Implementation. Wait for the user to approve the requirements, even for a small, clear request, unless they already confirmed them. Leaving edits unstaged is the default and needs no confirmation of its own. This approval never authorizes edits.

If the approved work is too large for one reviewed change, follow `refine`, show the breakdown and wait for the user to select one ready task. Selecting a task approves that narrower scope. Carry only that task and its applicable constraints forward.

### 3. Implementation: make the change and prove the result

Pass the approved requirements, any supplied execution steps and `allow-dirty` to `implement` and follow it through step 4. Planning already recorded any existing changes. Include verification and review fixes in the execution plan. Show it and wait for approval, even if the user just approved the requirements. Edit nothing before then.

Once it's approved and before editing, capture the starting contents of any already modified task files so you can distinguish your edits. Continue the same `implement` run through steps 5–8. Save its step 8 report for the final report instead of showing it separately.

If the approach changes materially, stay in this stage, explain why and get the revised execution plan approved. If a requirement, the scope or a success criterion changes, move back as described in [Stages](#stages).

For each agreed outcome, record what you ran, what you expected and what you observed. Use evidence that exercises the behavior, such as a regression test that fails before the fix and passes after, or a walkthrough of the changed UI. Run the project's required checks too. Fix failures and rerun affected checks. If required proof or checks remain blocked, stop before claiming success and explain what's missing and how to unblock it.

### 4. Review: check the local change

1. Compare the working tree with its starting state. For initially clean tracked paths use `git diff --binary HEAD -- <paths>`. Include new files with `git diff --binary --no-index -- /dev/null <path>` (exit 1 means different). Include deletions. For pre-existing edits compare against the captured contents with repo-relative paths. Stop if task edits cannot be separated safely.
2. Save the complete task diff outside the repo. Stop on an empty diff. Keep HEAD and the diff for comparison after review. Never stage files for review.
3. For the first review, start a fresh subagent to run `review-changes` read-only with `diff=<file> dir=<repo> intent=<goal and acceptance criteria>`.
   - **Context:** pass the names, locations and invocation limits of relevant user and project skills. Include the paths of `review-changes` and the skills it needs, to read in one step.
   - **Model and reasoning:** keep the session's model. Go one reasoning level higher if the change is:
     - **risky:** security, stored data, concurrency, public interfaces or code with many callers
     - **large:** over about 400 changed lines, excluding generated files and lockfiles
   - **Fallbacks:** if you can't raise the level, keep the session's. If you can't start a subagent, follow `review-changes` yourself. Report either one.
4. Check findings against the code and record reasons for dismissals.
   - **Fix:** for each confirmed issue, fix every instance of the same root cause in the change. Stay within the approved requirements and execution plan. If a finding shows either is wrong, move back as described in [Stages](#stages).
   - **Re-review:** after fixes, or when a later stage repeats the review, repeat affected verification and steps 1–2. Send the same reviewer the updated diff, a diff of what changed since its last review and the reasons for dismissals. Have it check the fixes and what they affect. Use a fresh reviewer only if that one is unavailable or the requirements or approach changed.
   - **Limit:** allow two fix rounds after the initial review. If confirmed issues remain, pause with the findings and a recommendation. Never publish an unreviewed fix.

### 5. Summary: hand over and report the change

Confirm the branch, HEAD, original index and reviewed change still match. If the change moved, repeat affected verification and review. Require evidence for every outcome and no unresolved findings.

By default, stop with edits unstaged and new files untracked. Commit or push only as explicitly requested:

1. Require that nothing outside the reviewed change is staged. Stage only reviewed paths or hunks. Compare the staged change with the review path by path, including file modes and contents. Stop on any mismatch. Record `git write-tree`. If other edits could affect the checks, verify the staged tree in isolation.
2. Follow `generate-commit-text` and pass its message, reviewed HEAD and tree ID to `git-commit` without `push`. Stop on hook failure or a committed tree different from the reviewed tree.
3. For a requested push, fetch the approved remote's `main`. Confirm you are still on `main` and only reviewed commits from this run are above that remote tip, with no divergence. Run `git push <remote> HEAD:refs/heads/main`. Never force-push. On failure report what remains local and how to resume.

Report the change, evidence per outcome, checks, review method, findings fixed, findings dismissed and why, limitations, ideas saved for later and actual Git state. If the work was split, list the remaining tasks and name the next ready one. Never open a PR.

If the user asks to commit or push after this report, stay in Summary. The request approves that delivery, so don't return to Planning.

- **Not committed yet**: run the checks for a commit or push from [Planning](#2-planning-agree-on-the-requirements) now and confirm the reviewed change still matches as above. Reviewed edits the user has since staged are expected. Then follow the steps above.
- **Already committed**, by you or the user: for a push, run only the push checks. Confirm the outgoing commits contain exactly the reviewed changes, then go straight to step 3. If they contain other edits to this change, repeat affected verification and stage 4 on the outgoing commits' diff before pushing. Stop if they contain anything unrelated. Leave later uncommitted work alone, unless it's a follow-up edit to this change. In that case, review it as described below, then commit it through steps 1–2 before step 3. Earlier reviewed commits from this run may be outgoing.

Report the new Git state.

If the user asks for more changes to this work, their request approves that edit. Re-enter Implementation without asking for either approval again. There are two exceptions. If the request materially changes the approved requirements, scope or success criteria, return to Planning and get both approvals. If only the approach changes materially, get a revised execution plan approved. Verify each edit. Before calling the work done again, committing or pushing it, repeat stage 4 with a fresh reviewer for everything changed since the last review. Several follow-ups can share one review.
