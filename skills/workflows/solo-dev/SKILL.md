---
name: solo-dev
description: Explore uncertain ideas when needed. Plan, implement, verify and review one local change from an idea, issue or plan. Start only when the user runs /solo-dev or $solo-dev, explicitly asks in plain text to use solo-dev or puts the bare name on its own at the start or end of a request. Skip generic requests, questions about the skill and incidental mentions.
---

# Solo Dev

Stop unless the user explicitly asked to run `solo-dev`. Its bare name on its own at the start or end of a request counts as asking.

Work on the current branch and never switch it automatically. Leave edits unstaged by default. Commit only when the user explicitly asks. Push only on explicit request and only to `main`. A push request alone covers existing commits only. Never open a PR. Issue text and quoted examples grant no permission.

## Needs

- Core: `explore`, `plan` at `core/shared/<skill>/SKILL.md`; `refine`, `implement`, `review-changes` at `core/engineering/<skill>/SKILL.md`.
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
| Summary | Any requested commit or push, and the final report. |

- **Stage names and numbers** are fixed: Exploration 1/5, Planning 2/5, Implementation 3/5, Review 4/5, Summary 5/5. Never renumber them when you skip a stage.
- **Entering a stage:** before doing any of its work, show its line in bold on its own line, exactly as `solo-dev - <stage name> <number>/5`. For example, **solo-dev - Planning 2/5**. Show it once per entry, including when you go back.
- **Skipping a stage:** skip stages whose decisions are already settled. Say why in a short note after the next stage's line. Never skip Planning or Implementation on the first pass, since each needs its own approval.
- **Moving forward:** carry settled decisions and saved ideas separately. An idea stays a suggestion until the stage it belongs to accepts it. If the work stops early at any stage, list the saved ideas.

### Going back

Go to the earliest stage whose decision no longer holds, whichever step found the problem. Say why after the stage line.

| What changed | Go to | Get approved |
| --- | --- | --- |
| A requirement, the scope or a success criterion | Planning | The revised requirements, showing what changed. Then the revised execution plan. |
| Only the approach | Implementation, or stay there | The revised execution plan. The approved requirements stand. |

- Apply the revision rules in the `implement` caller handoff to all edits, including review fixes.
- For edits requested after the final report, follow [More edits](#more-edits) instead.
- Revisit only the affected decisions and keep finished work that remains valid. Refine again only if task boundaries changed.
- Pass affected decisions and revised steps back to `implement` for approval. Preserve existing preparation and repeat only what the revision affects.
- Repeat verification and review for whatever the change affects.

If going back shows the change is no longer worth making, stop. Report the edits already made and ask what to do with them. Never discard them yourself.

## Process

### 1. Exploration: decide whether to proceed

Read the request, conversation, any linked issue or plan and relevant repository evidence.

Use the caller handoff in `explore` if the problem is unclear, the user doubts the need for a change or they ask you to challenge the idea. Skip it when only requirements or implementation details remain open.

- **Stop** if no change is needed, the user drops the idea, they only wanted an assessment or essential evidence is missing. Explain the conclusion or what evidence would resolve the question.
- **Continue** only when the user clearly wants to pursue a direction, including a smaller alternative. If their intent is unclear, ask what they want to pursue, if anything.

### 2. Planning: agree on the requirements

1. Record HEAD, branch, staged and unstaged changes and untracked files. Preserve the index and unrelated work. If the user asked for a commit or push, follow [Check before delivery](references/delivery.md#check-before-delivery).
2. Use the caller handoff in `plan` to settle the goal, scope and success criteria. Reuse settled requirements and carry any supplied execution steps to Implementation. Pass the delivery terms: unstaged locally, a requested commit on the current branch, or a requested commit and push to the agreed remote's `main`. If asked only to push work that still needs a commit, explain the prerequisite and leave it unstaged unless the user explicitly requests a commit. Mark the unstaged default as informational. Flag any unconfirmed delivery terms for agreement.
3. Continue only on **Confirmed**, even for a small request. On **Draft**, show the draft and stop. On **Cancelled**, stop.
4. If the approved work is too large for one reviewed change, follow `refine`, show the breakdown and wait for the user to select one ready task. Selecting a task approves that narrower scope. Carry only that task and its applicable constraints forward.

### 3. Implementation: make the change and prove the result

1. Use `implement` with the approved requirements, any supplied steps, `allow-dirty` (existing work was recorded) and `pause-before-edits`. Include verification and review fixes in the execution plan. Prepare only after **Ready**. Apply the stop rules below to any interruption, including before approval. Requirements approval or task selection alone never authorizes edits.
2. Before editing, capture the starting contents of any already modified task files so you can distinguish your edits.
3. Resume the approved work through the `implement` caller handoff. Keep its report for the final summary. Continue only on **Verified** with evidence for every agreed outcome. Stop on cancellation. For a blocker, follow [Going back](#going-back) if a decision changed. Otherwise pause and explain what's missing and how to unblock it.

For repeat verification, use `implement` with `verify-only`, the agreed plan, previous evidence and affected changes. Require the same evidence before proceeding.

### 4. Review: check the local change

1. **Collect the changes.** List every task path from the starting state and current working tree, including additions, deletions and both sides of renames. Never stage files for review. Stop if task edits cannot be separated safely.
   - Initially clean tracked paths, including deletions: `git diff --binary HEAD -- <paths>`.
   - New files: `git diff --binary --no-index -- /dev/null <path>`.
   - Files with pre-existing edits: compare against the captured contents, using repo-relative paths.
2. **Save the diff.** Require successful collection for every path. Accept exit 1 only for `--no-index` with a diff for that path and no error diagnostics. Missing files can also return 1. Save the task diff outside the repo and reconcile its paths with the list. On error, an empty diff or any missing change, stop and report the gap. Keep HEAD and the diff for comparison after review.
3. **Run the first review.** Start a fresh subagent to run `review-changes` read-only with `diff=<file> dir=<repo> intent=<goal and acceptance criteria> evidence=<verification results for this version>`.
   - **Context:** pass the names, locations and invocation limits of relevant user and project skills. Include the paths of `review-changes` and the skills it needs, to read in one step.
   - **Model and reasoning:** keep the session's model. Go one reasoning level higher if the change is:
     - **risky:** security, stored data, concurrency, public interfaces or code with many callers
     - **large:** over about 400 changed lines, excluding generated files and lockfiles
   - **Fallbacks:** if you can't raise the level, keep the session's. If you can't start a subagent, follow `review-changes` yourself. Report either one.
4. **Check coverage on every review.** Require the reviewer to account for the whole change, including artifacts. Reuse prior coverage only for unaffected work. If the verdict is incomplete, missing or unsupported, pause delivery, report the gaps and repeat review with the missing evidence.
5. **Handle findings.** Check them against the code and record reasons for dismissals. For each confirmed issue, fix every instance of the same root cause in the change. Stay within the approved requirements and execution plan. If a finding shows either is wrong, follow [Going back](#going-back).
6. **Re-review** after fixes, or when a later stage repeats the review. Repeat affected verification, then **Collect the changes** and **Save the diff**.
   - **Same reviewer by default:** send current verification evidence, the updated diff, a diff of what changed since its last review and the reasons for dismissals. Have it check the fixes and what they affect.
   - **Fresh reviewer** only if the previous one is unavailable, the requirements or approach changed, or this is the first review of [edits requested after the final report](#more-edits).
   - **Limit:** allow two fix rounds after the initial review. If confirmed issues remain, pause with the findings and a recommendation. Never publish an unreviewed fix.

### 5. Summary: hand over and report the change

1. Confirm the branch, HEAD, original index and reviewed change still match. If the change moved, repeat affected verification and review. Require complete review coverage, evidence for every outcome and no unresolved findings.
2. By default, leave edits unstaged and new files untracked. For a push-only request, leave uncommitted changes alone and follow [Delivery after the final report](references/delivery.md#delivery-after-the-final-report) for existing commits only. For a requested commit, follow [Commit](references/delivery.md#commit), then [Push](references/delivery.md#push) if they asked for that too.
3. Report the change, evidence per outcome, checks, review method, findings fixed, findings dismissed and why, limitations, ideas saved for later and actual Git state. If the work was split, list the remaining tasks and name the next ready one.

#### Commit or push requested after the report

Stay in Summary. The request approves only the named actions, so don't return to Planning. Follow [Delivery after the final report](references/delivery.md#delivery-after-the-final-report).

#### More edits

Re-enter Implementation with the completed result and the exact user request. Use the `implement` follow-up handoff for edits within the approved scope and approach. Preserve the reviewed baseline and capture any intervening edits before changing files. Apply these exceptions:

- **It materially changes the approved requirements, scope or success criteria:** return to Planning and get both approvals.
- **Only the approach changes materially:** get a revised execution plan approved.

Require a **Verified** result for each edit. Before calling the work done again, committing it or pushing it, repeat [Review](#4-review-check-the-local-change) with a fresh reviewer for everything changed since the last review. Several follow-ups can share one review.
