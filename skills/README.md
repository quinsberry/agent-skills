# Skills

Every skill in this repo, how the workflows behave and how to install skills without the pack installer. To get started, see the [main README](../README.md).

- [Workflows](#workflows)
- [Core](#core)
- [Internal](#internal)
- [Dependencies](#dependencies)
- [Install without packs](#install-without-packs)

## Workflows

Combine core skills into a bigger job.

| Skill | What it does |
|---|---|
| [`solo-dev`](workflows/solo-dev/SKILL.md) | Plan, implement, verify and review one change on the current branch. Leave edits unstaged unless you explicitly request a commit, or a commit and push to `main` |
| [`start-initiative`](workflows/start-initiative/SKILL.md) | Take an idea or a stakeholder's request to approved, published tickets: find the problem, agree on the goal, split it into tickets, review them and publish what you approve. Can end in "not yet" or "no" with a draft reply |
| [`team-dev`](workflows/team-dev/SKILL.md) | Plan, implement, verify and review one change on a fresh feature branch. Commit and use `create-pr` to open a ready-for-review PR. Reuse a matching branch only when explicitly resuming work |
| [`update-tickets`](workflows/update-tickets/SKILL.md) | Change published tickets, or add a ticket to an existing epic: check what the change affects, rewrite the text, review it and apply what you approve. Checks what the team has already started and preserves completed work |

### How to start them

Ask for these workflows by name: `solo-dev`, `start-initiative`, `team-dev` and `update-tickets`. For example, “Use solo-dev to add dark mode” or “Use team-dev to fix issue #342”. The two development workflows accept an idea, issue or plan.

### Development workflows

- **“Use solo-dev. Do we need caching here?”** starts with `explore`. Both development workflows use it when the problem is unclear, you question the need for a change or you want to challenge an idea. They can stop before branch or publication checks if no change is needed, you only wanted an assessment or essential evidence is missing.
- **“Use team-dev to add CSV export”** skips exploration.

Once you choose a direction, both reuse settled answers, use `plan` to agree on the requirements and `refine` when you need to choose one task from a larger change. You approve twice before any edits: first the scope plan for what to build, then the implementation plan for how to build it.

### Product workflows

- **“Use start-initiative. Sales asked for an Excel export”** starts by finding out why they need it. It asks where to put the ticket files before anything else. You approve twice: first the definition, then the tickets. Change a few tickets and the rest stay approved, unless your change affects them. Tickets stay as Markdown files or go to Jira.
- **“Use update-tickets to add filters to the export story”** starts by reading the ticket and finding others that the change affects. You approve the scope, then the exact changes. For an isolated typo on one to-do ticket, you only approve the final edit.

The Jira steps haven't been tested on a live Jira yet.

### Pull request skills

The PR skills need the [`gh`](https://cli.github.com/) CLI, signed in. Only GitHub is supported for now: each PR skill keeps its host commands in `references/<host>.md`, so another host is a new file there.

## Core

Each does one job you may want to start on its own. Call them by name, such as `/plan` in Claude Code or `$plan` in Codex: plain text won't start them. Within this repository, they depend only on internal skills.

| Skill | What it does |
|---|---|
| [`address-pr-comments`](core/engineering/address-pr-comments/SKILL.md) | Work through a PR's open review comments one at a time: `fetch-pr` and `fetch-pr-comments` get them, `assess-comment` weighs each one, the skill makes and verifies the changes you approve, `generate-commit-text` and `git-commit` commit them, `approve-pr-comments` gets your approval on the replies, and `post-pr-comments` posts them |
| [`commit-changes`](core/engineering/commit-changes/SKILL.md) | Commit staged changes or stage only the current task's files first. Write the message from the staged diff |
| [`create-pr`](core/engineering/create-pr/SKILL.md) | Push the current branch's existing commits and open a ready-for-review GitHub PR. Asks before updating an existing PR and returns the verified link |
| [`explore`](core/shared/explore/SKILL.md) | Clarify a vague problem, challenge an idea, find the problem behind someone else's request or decide whether it's worth pursuing. Can end with a simpler alternative or a question worth testing. Creates no files |
| [`implement`](core/engineering/implement/SKILL.md) | Work from the conversation or pass agreed decisions or execution steps with `plan=`. Asks only about blockers, gets approval for the steps, does the work and verifies it. Doesn't review its own code. Never commits |
| [`plan`](core/shared/plan/SKILL.md) | Work through open choices with `grill`, then get a structured plan with decisions, reasons and success criteria. Stop early for a draft with open questions. Saves a file only with `out=<path>` |
| [`publish-tickets`](core/product/publish-tickets/SKILL.md) | Publish Markdown tickets to Jira once you approve them. Safe to run again: it finishes an interrupted run and leaves published tickets alone. Not tested on a live Jira yet |
| [`refine`](core/engineering/refine/SKILL.md) | Break requirements into ordered tasks with scope, dependencies and acceptance criteria in chat. Creates no tickets |
| [`review-candidate`](core/interview/review-candidate/SKILL.md) | Turn a technical interview transcript (`.docx` or `.md`) into a hire/no-hire recommendation |
| [`review-changes`](core/engineering/review-changes/SKILL.md) | Review a diff, branch, commit or uncommitted changes for bugs, risks, scale, missing tests and dead weight, reading the connected code (parallel sub-agents on big changes). Lists findings, changes nothing |
| [`review-pr`](core/engineering/review-pr/SKILL.md) | Review a PR: `fetch-pr` gets it, `review-diff` reviews it, `draft-pr-comments` turns the findings into comments on diff lines, `fetch-pr-comments` and `mark-duplicate-pr-comments` skip problems others already raised, `approve-pr-comments` gets your approval, and `post-pr-comments` posts. Has a drafts-only mode so another agent or model can run the review while the caller keeps the approval step |
| [`review-tickets`](core/product/review-tickets/SKILL.md) | Check whether tickets are ready for a team to start on. Lists what's unclear, missing or untestable, changes nothing |
| [`work-history`](core/career/work-history/SKILL.md) | Export and sanitize your work history into an inventory and a seniority analysis |
| [`write-tickets`](core/product/write-tickets/SKILL.md) | Draft Markdown tickets in work order, with an epic when there's more than one. Publishes nothing |

## Internal

Guidelines and building blocks that only other skills read. You never start them yourself, and they use no other skill.

| Skill | What it does |
|---|---|
| [`approve-pr-comments`](internal/approve-pr-comments/SKILL.md) | Show every PR comment draft and record which ones you approve, edit or drop, including bringing back ones marked as duplicates. Waits for your explicit approval and posts nothing |
| [`approve-tickets`](internal/approve-tickets/SKILL.md) | Show draft tickets and record which ones you approve, change or drop. Asks again only about tickets that changed or were affected |
| [`assess-comment`](internal/assess-comment/SKILL.md) | Judge one review comment against the code (agree, partly agree, disagree) with evidence, and propose a change with a plan or a reply only. Changes nothing |
| [`chat-style`](internal/chat-style/SKILL.md) | How chat replies, plans and approval requests read: the answer or decision first, nothing repeated, risks always shown, and only the changes after a revision |
| [`draft-pr-comments`](internal/draft-pr-comments/SKILL.md) | Turn review findings into PR comment drafts, each placed on a line inside the diff, or made a review-body summary when it can't be |
| [`fetch-pr`](internal/fetch-pr/SKILL.md) | Pin a PR at its head commit and get its code, to read (no checkout, temp clone if needed) or to edit (head branch checked out). Returns metadata, a diff file and the intent |
| [`fetch-pr-comments`](internal/fetch-pr-comments/SKILL.md) | Fetch every review thread, review summary and conversation comment on a PR, all pages, as one host-neutral JSON file |
| [`generate-commit-text`](internal/generate-commit-text/SKILL.md) | Write a Conventional Commits message for the staged changes, or the unstaged ones when nothing is staged. Never commits |
| [`git-commit`](internal/git-commit/SKILL.md) | Commit the staged changes with a supplied message. Stop if HEAD or the staged tree changed. Push only if asked |
| [`grill`](internal/grill/SKILL.md) | Uncover blind spots and present independent choices in order of impact. Explain recommendations and alternatives, or ask directly when the answer depends on your preferences. Look up facts directly by default and ask in rounds using native options or Markdown |
| [`mark-duplicate-pr-comments`](internal/mark-duplicate-pr-comments/SKILL.md) | Mark each draft that raises a problem someone already commented on, with a link to that comment. Keeps the drafts so you can bring one back |
| [`post-pr-comments`](internal/post-pr-comments/SKILL.md) | Post the approved drafts from a drafts file to a PR: inline comments as one review, thread replies, conversation comments. Never resolves threads |
| [`pr-comment-style`](internal/pr-comment-style/SKILL.md) | How PR comments and replies read: one terse line per finding with a severity prefix, and replies that say what was done |
| [`review-diff`](internal/review-diff/SKILL.md) | Review a ready-made diff against the connected code (parallel sub-agents on big changes) and return verified findings, optionally as JSON. Uses the guidance its caller selected |
| [`select-relevant-skills`](internal/select-relevant-skills/SKILL.md) | How to select, reuse and pass along relevant user and project guidance |
| [`stage-boundaries`](internal/stage-boundaries/SKILL.md) | Keep a conversation on its current stage: save ideas that belong later, reopen earlier decisions only for a reason and hand over when it's time to move |
| [`think-first`](internal/think-first/SKILL.md) | Guidelines against common LLM mistakes: think before acting, keep it simple, make surgical changes, verify |
| [`ticket-format`](internal/ticket-format/SKILL.md) | The templates for epics, stories, tasks, bugs and spikes, with rules for titles and wording |
| [`ticket-tracker`](internal/ticket-tracker/SKILL.md) | Agree where ticket files go, then connect to a tracker, find tickets and read them. Supports Markdown files and Jira, with each tracker's steps in `references/` |

## Dependencies

Read the skill dependencies from left to right. Workflows can use both core and internal skills. Core skills can only use internal skills. Each arrow points to a direct dependency and matches the outline of the skill that reads it.

`explore`, `plan`, `implement`, `review-changes`, `review-pr` and `address-pr-comments` also look for relevant user and project skills available to the agent. They reuse guidance within a task and check for additional expertise only when needed. These optional skills are outside the graph.

![Skill dependency graph](../assets/skill-dependencies.svg)

To regenerate the graph or focus on one skill, see the [utilities README](../packages/utils/README.md#skill-dependency-graph).

## Install without packs

The [pack installer](../packages/installer/README.md) is the easiest way to get a workflow with everything it needs. Use one of these methods to choose skills yourself or stay in sync with the repo.

### Official skills CLI

```bash
# All skills
npx skills@latest add quinsberry/agent-skills

# Or only the ones you want
# (a workflow needs every skill it reads; see its "Needs")
npx skills@latest add quinsberry/agent-skills --skill commit-changes --skill generate-commit-text --skill git-commit
```

This copies the skills. To update them, and install any skills added to the repo since:

```bash
npx skills@latest update --discover
```

**Use `--discover` only if you want repository-wide discovery.** It can install skills outside your chosen packs. Plain `update` refreshes existing skills and can leave new dependencies missing. `update` never removes a skill deleted from the repo; remove it with `npx skills@latest remove <name>`.

### Symlinks

To stay in sync with the repo instead, symlink the skills into your agent's skills folder:

```bash
git clone https://github.com/quinsberry/agent-skills.git ~/agent-skills
```

Then link them, and run the same lines again after each `git pull`: they add links for new skills and remove links to skills that moved or were deleted.

```bash
for d in ~/.claude/skills ~/.codex/skills; do   # Claude Code, Codex
  mkdir -p "$d"
  find "$d" -maxdepth 1 -type l ! -exec test -e {} \; -delete   # drop broken links
  find ~/agent-skills/skills -name SKILL.md -exec dirname {} \; | xargs -I{} ln -sfn {} "$d"/
done
```
