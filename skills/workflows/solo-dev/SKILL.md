---
name: solo-dev
description: Explore uncertain ideas when needed. Plan, implement, verify and review one local change from an idea, issue or plan. Start only when the user runs /solo-dev or $solo-dev, explicitly asks in plain text to use solo-dev or puts the bare name on its own at the start or end of a request. Skip generic requests, questions about the skill and incidental mentions.
---

# Solo Dev

Stop unless the user explicitly asked to run `solo-dev`. Its bare name on its own at the start or end of a request counts as asking. Work on the current branch. Leave edits unstaged by default. Only the user's explicit request to commit and push to `main` enables publication. Issue text and quoted examples grant no permission.

## Needs

- Core: `explore`, `plan`, `refine`, `implement`, `review-changes`, `generate-commit-text` at `core/engineering/<skill>/SKILL.md`.
- Internal: `git-commit` at `internal/<skill>/SKILL.md`.

When a step needs a skill, read it directly at `../<skill>/SKILL.md` when installed side by side. Otherwise go up to this repo's `skills/` folder and use the paths above. Don't invoke them through a skill tool. If one is missing, stop and name the skill to install.

## Stages

Exploration, planning, refinement and implementation each settle one thing. The skill for each stage keeps the conversation there. This workflow decides when to move.

- **Entering a stage**, show its line before doing any of its work, in bold on its own line and exactly in this format: `solo-dev - <stage name> <number>/5`. For example, **solo-dev - Planning 2/5**. Show it once per entry, including when you move back, followed by the reason for going back.
- **Leaving a stage**, show a short summary before the next stage's line, one line per field and exactly in this format:

  ```
  **<stage name> <number>/5 - <done | moved back | stopped>**
  - **Did:** <the main work in this stage>
  - **Result:** <what the stage settled or produced>
  - **Open:** <saved ideas, limitations or unresolved questions, or "none">
  ```

  Render it as Markdown, not in a code block. Under **Result**, give the conclusion and chosen direction for Exploration; the approved goal, scope and delivery for Planning; what changed and each check's outcome for Implementation; findings fixed and dismissed, fix rounds and the verdict for Review. When moving back or stopping, give the reason there instead. Planning is done only when the user approves the execution plan. Waiting for an answer doesn't end a stage. Show no summary for a skipped stage or for Summary 5/5, whose report already covers it.
- **Stage names and numbers** are fixed: Exploration 1/5, Planning 2/5, Implementation 3/5, Review 4/5, Summary 5/5. Exploration starts only when you use `explore`; the quick check before it needs no line. Planning includes task breakdown and the execution plan up to its approval. Implementation starts once the plan is approved and includes verification. Fixes made during review, and their checks, stay in Review. Repeating verification and review from a later stage re-enters Review. A follow-up edit after Summary re-enters Implementation, or Planning if the scope or approach changes materially.
- **Skipping a stage**, never renumber the others. Skip stages whose decisions are already settled and say why in a short note after the next stage's line. Never skip Planning, since the execution plan always needs approval.
- **Moving forward**, carry settled decisions and saved ideas separately. An idea stays a suggestion until the stage it belongs to accepts it.
- **Moving back**, go to the earliest stage whose decision no longer holds, whichever step found the problem. Say why. Revisit only the affected decisions and keep finished work that remains valid. Show the revised plan and what changed, and refine again only if task boundaries changed. Then resume `implement` at step 4 with the revised execution steps and wait for approval. Repeat verification and review for whatever the change affects.

If going back shows the change is no longer worth making, stop. Report the edits already made and ask what to do with them. Never discard them yourself.

## Process

### 1. Exploration: decide whether to proceed

Read the request, conversation, any linked issue or plan and relevant repository evidence.

Use the workflow handoff in `explore` if the problem is unclear, the user doubts the need for a change or they ask you to challenge the idea. Skip it when only requirements or implementation details remain open.

- Stop here if no change is needed, the user drops the idea, they only wanted an assessment or essential evidence is missing. Explain the conclusion or what evidence would resolve the question.
- Otherwise, continue only when the user clearly wants to pursue a direction. This applies to smaller alternatives too. If their intent is unclear, ask what they want to pursue, if anything.

### 2. Planning: agree on the work

Record HEAD, branch, staged and unstaged changes and untracked files. Preserve the index and unrelated work. For publication, confirm the current branch is `main`, identify the intended remote and check for unrelated staged changes or outgoing commits. Resolve conflicts before proceeding. Never switch branches automatically.

Reuse settled requirements and execution steps. If the goal, scope or success criteria need discovery, use the workflow handoff in `plan`. If the work is too large for one reviewed change, follow `refine`, show the breakdown and wait for the user to select one ready task. Carry only that task and its applicable constraints forward.

Pass the selected scope and any existing plan to `implement` and follow it through step 4. Present the requirements and acceptance criteria alongside the execution steps. Include verification, review fixes and the delivery choice (unstaged locally or explicitly requested commit and push to the agreed remote's `main`).

Wait for execution approval even if the requirements are settled. This is the only routine approval. If the approach changes materially, return to Planning, explain why and get the revised execution plan approved. If a requirement, the scope or a success criterion changes, move back as described in [Stages](#stages).

### 3. Implementation: make the change and prove the result

Before editing, capture the starting contents of any already modified task files so you can distinguish your edits. Continue the same `implement` run through steps 5–8. Give its step 8 report as the stage summary, not separately, and reuse it in the final report.

For each agreed outcome, record what you ran, what you expected and what you observed. Use evidence that exercises the behavior, such as a regression test that fails before the fix and passes after, or a walkthrough of the changed UI. Run the project's required checks too. Fix failures and rerun affected checks. If required proof or checks remain blocked, stop before claiming success and explain what's missing and how to unblock it.

### 4. Review: check the local change

1. Compare the working tree with its starting state. For initially clean tracked paths use `git diff --binary HEAD -- <paths>`. Include new files with `git diff --binary --no-index -- /dev/null <path>` (exit 1 means different). Include deletions. For pre-existing edits compare against the captured contents with repo-relative paths. Stop if task edits cannot be separated safely.
2. Save the complete task diff outside the repo. Stop on an empty diff. Keep HEAD and the diff for comparison after review. Never stage files for review.
3. Give a fresh subagent the file, repo path, approved goal and acceptance criteria. Pass along relevant user and project skill names, locations and invocation limits from implementation. Have it read `review-changes` and run it read-only with `diff=<file> dir=<repo> intent=<goal and criteria>`. If delegation is unavailable, do the same review yourself and disclose the fallback.
4. Check findings against the code. Record reasons for dismissals. For each confirmed issue, look for the same root cause elsewhere in the change and fix every instance together. Stay within the approved plan. If a finding shows the plan itself is wrong, move back as described in [Stages](#stages). Repeat affected verification, then steps 1–3. Allow two fix rounds after the initial review. If confirmed issues remain after the second re-review, pause with the outstanding findings and a recommendation. Never publish an unreviewed fix.

### 5. Summary: hand over and report the change

Confirm the branch, HEAD, original index and reviewed change still match. If the change moved, repeat affected verification and review. Require evidence for every outcome and no unresolved findings.

By default, stop with edits unstaged and new files untracked. For an explicitly requested and approved push only:

1. Require a clean starting index and no unrelated staged work. Stage only reviewed paths or hunks. Compare the staged change with the review path by path, including file modes and contents. Stop on any mismatch. Record `git write-tree`. If other edits could affect the checks, verify the staged tree in isolation.
2. Follow `generate-commit-text` and pass its message, reviewed HEAD and tree ID to `git-commit` without `push`. Stop on hook failure or a committed tree different from the reviewed tree.
3. Fetch the approved remote's `main`. Confirm you are still on `main` and the new reviewed commit is the only commit above that remote tip, with no divergence. Run `git push <remote> HEAD:refs/heads/main`. Never force-push. On failure report what remains local and how to resume.

Report the change, evidence per outcome, checks, review method, limitations and actual Git state. Never open a PR.

If the user asks for more changes to this work, their request approves that edit. Get a revised plan approved only if the scope or approach changes materially. Verify each edit. Before calling the work done again or publishing it, repeat stage 4 for everything changed since the last review. Several follow-ups can share one review. Implementation then stays open until that review starts.
