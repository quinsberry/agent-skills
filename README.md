<h1 align="center">
  <img alt="Agent skills" src="assets/agent-skills-logo-any.svg" width="320">
</h1>

The agent skills I use with Claude Code and Codex. Use a workflow for the whole job, or a single skill for one step.

## `solo-dev`

Works on your current branch and leaves the edits unstaged for you to check.

![solo-dev in five stages. 1, Exploration: explore, only if needed. 2, Planning: plan, then refine only if needed. You approve the scope plan. 3, Implementation: implement. You approve the implementation plan before any edits. 4, Review: review-changes. 5, Summary: edits left unstaged for you to check.](assets/workflows/solo-dev.svg)

## `team-dev`

Works on a feature branch and opens a PR that's ready for review.

![team-dev in seven stages. 1, Exploration: explore, only if needed. 2, Planning: plan, then refine only if needed. You approve the scope plan. 3, Implementation: implement. You approve the implementation plan before any edits. 4, Review: review-changes. 5, Commit: generate-commit-text and the internal skill git-commit. 6, Pull request: create-pr. 7, Summary: PR open and ready for review.](assets/workflows/team-dev.svg)

## `start-initiative`

For product owners. Turns your own idea or a stakeholder's request into a standalone ticket or an epic with stories, tasks, bugs and spikes, saved as Markdown files or published to Jira. It can also end in a clear "no". You don't need the code.

![start-initiative in six stages. 1, Discovery: the internal skill ticket-tracker looks for existing tickets, and explore runs only if needed. 2, Definition: plan. You approve the definition. 3, Tickets: write-tickets. 4, Review: review-tickets and the internal skill approve-tickets. You approve the tickets before anything is published. 5, Publish: publish-tickets. 6, Summary: tickets ready for the team.](assets/workflows/start-initiative.svg)

## `update-tickets`

For product owners. Changes tickets the team already has, or adds a ticket to an existing epic. For work in progress, it recommends a comment, an edit with a comment once the team agrees, or a follow-up ticket. Finished tickets stay untouched.

![update-tickets in five stages. 1, Impact: the internal skill ticket-tracker reads the tickets and finds others the change affects. You approve the scope except for simple editorial fixes. 2, Draft changes: write-tickets. 3, Review: review-tickets for substantial changes and the internal skill approve-tickets for all changes. You approve the new text before anything is applied. 4, Publish: publish-tickets, only if there are new tickets. 5, Summary: results and follow-ups.](assets/workflows/update-tickets.svg)

## Start a workflow

Start a workflow in plain text ("Use solo-dev to add dark mode") or by name (`/solo-dev` in Claude Code, `$solo-dev` in Codex). It runs the skills it needs for you. To run one of those yourself, such as `plan` or `implement`, call it by name: plain text won't start it.

Other skills cover work outside these workflows, such as `commit-changes` for a quick commit, `review-pr` for reviewing a PR and `address-pr-comments` for answering review comments. See [all skills](#skills).

## Install

### Install packs

The pack installer requires Node.js 26 or later and includes the official [skills CLI](https://github.com/vercel-labs/skills).

```bash
npx @quinsberry/agent-skills              # Install or manage packs
npx @quinsberry/agent-skills add          # Pick one or more packs
npx @quinsberry/agent-skills add solo     # Local development and commits
npx @quinsberry/agent-skills add team     # Branches, pull requests and reviews
npx @quinsberry/agent-skills add product  # Product Owner: epics, stories, tasks, bugs and spikes
npx @quinsberry/agent-skills add all      # All packs currently offered
npx @quinsberry/agent-skills list
npx @quinsberry/agent-skills update
npx @quinsberry/agent-skills remove       # Pick packs or individual skills
npx @quinsberry/agent-skills remove solo
npx @quinsberry/agent-skills remove all   # Every tracked installation from this repo
```

Choose the current project (`-p`) or global installation (`-g`). Each scope is managed across agents. Adding a pack skips skills already present in that scope. To install existing skills for another agent, use the official CLI directly.

The first skill in each pack identifies it. The installer reads the official CLI's inventory each time and keeps no separate history. Updates refresh installed skills and ask before adding missing skills. Choosing All never subscribes you to future packs. Career and interview skills are outside the current packs.

Review the names before confirming removal. Removing a pack preserves skills shared with remaining packs but can include skills you installed separately. Removing individual skills can break workflows. **Remove all** includes standalone skills from this repository, even those outside the packs. Untracked files and other sources are excluded.

**Upgrading the product pack** — Run `npx @quinsberry/agent-skills update` and accept the missing skills. Verify that `update-tickets`, `write-tickets` and `review-tickets` are installed before removing the old `update-stories`, `write-stories` and `review-stories` copies individually in the same scope. Update saved prompts to use the new names. There are no aliases.

### Install directly with the official CLI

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

## Skills

### Workflows

Combine core skills into a bigger job.

| Skill | What it does |
|---|---|
| [`address-pr-comments`](skills/workflows/address-pr-comments/SKILL.md) | Work through a PR's open review comments one at a time: `fetch-pr` and `fetch-pr-comments` get them, `assess-comment` weighs each one, `implement` makes the approved changes, `generate-commit-text` and `git-commit` commit them, `approve-pr-comments` gets your approval on the replies, and `post-pr-comments` posts them |
| [`commit-changes`](skills/workflows/commit-changes/SKILL.md) | Commit staged changes or stage only the current task's files first. Write the message from the staged diff |
| [`solo-dev`](skills/workflows/solo-dev/SKILL.md) | Plan, implement, verify and review one change on the current branch. Leave edits unstaged unless you explicitly request a commit and push to `main` |
| [`start-initiative`](skills/workflows/start-initiative/SKILL.md) | Take an idea or a stakeholder's request to approved, published tickets: find the problem, agree on the goal, split it into tickets, review them and publish what you approve. Can end in "not yet" or "no" with a draft reply |
| [`team-dev`](skills/workflows/team-dev/SKILL.md) | Plan, implement, verify and review one change on a fresh feature branch. Commit and use `create-pr` to open a ready-for-review PR. Reuse a matching branch only when explicitly resuming work |
| [`update-tickets`](skills/workflows/update-tickets/SKILL.md) | Change published tickets, or add a ticket to an existing epic: check what the change affects, rewrite the text, review it and apply what you approve. Checks what the team has already started and preserves completed work |

Ask for these workflows by name: `solo-dev`, `start-initiative`, `team-dev` and `update-tickets`. For example, “Use solo-dev to add dark mode” or “Use team-dev to fix issue #342”. The two development workflows accept an idea, issue or plan.

“Use solo-dev. Do we need caching here?” starts with `explore`. Both development workflows use it when the problem is unclear, you question the need for a change or you want to challenge an idea. They can stop before branch or publication checks if no change is needed, you only wanted an assessment or essential evidence is missing.

“Use team-dev to add CSV export” skips exploration. Once you choose a direction, both reuse settled answers, use `plan` to agree on the requirements and `refine` when you need to choose one task from a larger change. You approve twice before any edits: first the scope plan for what to build, then the implementation plan for how to build it.

“Use start-initiative. Sales asked for an Excel export” starts by finding out why they need it. It asks where to put the ticket files before anything else. You approve twice: first the definition, then the tickets. Change a few tickets and the rest stay approved, unless your change affects them. Tickets stay as Markdown files or go to Jira. The Jira steps haven't been tested on a live Jira yet.

“Use update-tickets to add filters to the export story” starts by reading the ticket and finding others that the change affects. You approve the scope, then the exact changes. For an isolated typo on one to-do ticket, you only approve the final edit.

The PR skills need the [`gh`](https://cli.github.com/) CLI, signed in. Only GitHub is supported for now: each PR skill keeps its host commands in `references/<host>.md`, so another host is a new file there.

### Core

Each does one job you may want to start on its own. Within this repository, they depend only on internal skills.

| Skill | What it does |
|---|---|
| [`create-pr`](skills/core/engineering/create-pr/SKILL.md) | Push the current branch's existing commits and open a ready-for-review GitHub PR. Asks before updating an existing PR and returns the verified link |
| [`explore`](skills/core/shared/explore/SKILL.md) | Clarify a vague problem, challenge an idea, find the problem behind someone else's request or decide whether it's worth pursuing. Can end with a simpler alternative or a question worth testing. Creates no files |
| [`generate-commit-text`](skills/core/engineering/generate-commit-text/SKILL.md) | Write a Conventional Commits message for the staged changes, or the unstaged ones when nothing is staged. Never commits |
| [`implement`](skills/core/engineering/implement/SKILL.md) | Work from the conversation or pass agreed decisions or execution steps with `plan=`. Asks only about blockers, gets approval for the steps, does the work and verifies it. Doesn't review its own code. Never commits |
| [`plan`](skills/core/shared/plan/SKILL.md) | Work through open choices with `grill`, then get a structured plan with decisions, reasons and success criteria. Stop early for a draft with open questions. Saves a file only with `out=<path>` |
| [`publish-tickets`](skills/core/product/publish-tickets/SKILL.md) | Publish Markdown tickets to Jira once you approve them. Safe to run again: it finishes an interrupted run and leaves published tickets alone. Not tested on a live Jira yet |
| [`refine`](skills/core/engineering/refine/SKILL.md) | Break requirements into ordered tasks with scope, dependencies and acceptance criteria in chat. Creates no tickets |
| [`review-candidate`](skills/core/interview/review-candidate/SKILL.md) | Turn a technical interview transcript (`.docx` or `.md`) into a hire/no-hire recommendation |
| [`review-changes`](skills/core/engineering/review-changes/SKILL.md) | Review a diff, branch, commit or uncommitted changes for bugs, risks, scale, missing tests and dead weight, reading the connected code (parallel sub-agents on big changes). Lists findings, changes nothing |
| [`review-pr`](skills/core/engineering/review-pr/SKILL.md) | Review a PR: `fetch-pr` gets it, `review-diff` reviews it, `draft-pr-comments` turns the findings into comments on diff lines, `fetch-pr-comments` and `mark-duplicate-pr-comments` skip problems others already raised, `approve-pr-comments` gets your approval, and `post-pr-comments` posts. Has a drafts-only mode so another agent or model can run the review while the caller keeps the approval step |
| [`review-tickets`](skills/core/product/review-tickets/SKILL.md) | Check whether tickets are ready for a team to start on. Lists what's unclear, missing or untestable, changes nothing |
| [`work-history`](skills/core/career/work-history/SKILL.md) | Export and sanitize your work history into an inventory and a seniority analysis |
| [`write-tickets`](skills/core/product/write-tickets/SKILL.md) | Draft Markdown tickets in work order, with an epic when there's more than one. Publishes nothing |

### Internal

Guidelines and building blocks that only other skills read. You never start them yourself, and they use no other skill.

| Skill | What it does |
|---|---|
| [`approve-pr-comments`](skills/internal/approve-pr-comments/SKILL.md) | Show every PR comment draft and record which ones you approve, edit or drop, including bringing back ones marked as duplicates. Waits for your explicit approval and posts nothing. Only other skills read it |
| [`approve-tickets`](skills/internal/approve-tickets/SKILL.md) | Show draft tickets and record which ones you approve, change or drop. Asks again only about tickets that changed or were affected. Only other skills read it |
| [`assess-comment`](skills/internal/assess-comment/SKILL.md) | Judge one review comment against the code (agree, partly agree, disagree) with evidence, and propose a change with a plan or a reply only. Changes nothing. Only other skills read it |
| [`draft-pr-comments`](skills/internal/draft-pr-comments/SKILL.md) | Turn review findings into PR comment drafts, each placed on a line inside the diff, or made a review-body summary when it can't be. Only other skills read it |
| [`fetch-pr`](skills/internal/fetch-pr/SKILL.md) | Pin a PR at its head commit and get its code, to read (no checkout, temp clone if needed) or to edit (head branch checked out). Returns metadata, a diff file and the intent. Only other skills read it |
| [`fetch-pr-comments`](skills/internal/fetch-pr-comments/SKILL.md) | Fetch every review thread, review summary and conversation comment on a PR, all pages, as one host-neutral JSON file. Only other skills read it |
| [`git-commit`](skills/internal/git-commit/SKILL.md) | Commit the staged changes with a supplied message. Stop if HEAD or the staged tree changed. Push only if asked |
| [`grill`](skills/internal/grill/SKILL.md) | Uncover blind spots and present independent choices in order of impact. Explain recommendations and alternatives, or ask directly when the answer depends on your preferences. Look up facts directly by default and ask in rounds using native options or Markdown |
| [`mark-duplicate-pr-comments`](skills/internal/mark-duplicate-pr-comments/SKILL.md) | Mark each draft that raises a problem someone already commented on, with a link to that comment. Keeps the drafts so you can bring one back. Only other skills read it |
| [`post-pr-comments`](skills/internal/post-pr-comments/SKILL.md) | Post the approved drafts from a drafts file to a PR: inline comments as one review, thread replies, conversation comments. Never resolves threads. Only other skills read it |
| [`pr-comment-style`](skills/internal/pr-comment-style/SKILL.md) | How PR comments and replies read: one terse line per finding with a severity prefix, and replies that say what was done. Only other skills read it |
| [`review-diff`](skills/internal/review-diff/SKILL.md) | Review a ready-made diff against the connected code (parallel sub-agents on big changes) and return verified findings, optionally as JSON. Uses the guidance its caller selected. Only other skills read it |
| [`select-relevant-skills`](skills/internal/select-relevant-skills/SKILL.md) | How to select, reuse and pass along relevant user and project guidance. Only other skills read it |
| [`stage-boundaries`](skills/internal/stage-boundaries/SKILL.md) | Keep a conversation on its current stage: save ideas that belong later, reopen earlier decisions only for a reason and hand over when it's time to move. Only other skills read it |
| [`think-first`](skills/internal/think-first/SKILL.md) | Guidelines against common LLM mistakes: think before acting, keep it simple, make surgical changes, verify. Only other skills read it |
| [`ticket-format`](skills/internal/ticket-format/SKILL.md) | The templates for epics, stories, tasks, bugs and spikes, with rules for titles and wording. Only other skills read it |
| [`ticket-tracker`](skills/internal/ticket-tracker/SKILL.md) | Agree where ticket files go, then connect to a tracker, find tickets and read them. Supports Markdown files and Jira, with each tracker's steps in `references/`. Only other skills read it |

## Dependencies

Read the skill dependencies from left to right. Workflows can use both core and internal skills. Core skills can only use internal skills. Each arrow points to a direct dependency and matches the outline of the skill that reads it.

`explore`, `plan`, `implement`, `review-changes` and `review-pr` also look for relevant user and project skills available to the agent. They reuse guidance within a task and check for additional expertise only when needed. These optional skills are outside the graph.

![Skill dependency graph](skill-graph.svg)

Regenerate the graph with [Bun](https://bun.sh/) and [Graphviz](https://graphviz.org/), or focus on one skill and everything it needs. Run these commands from the repo root.

```bash
packages/utils/src/skill-graph.ts > skill-graph.svg
packages/utils/src/skill-graph.ts address-pr-comments > /tmp/address-pr-comments.svg
```

Use `--dot` to print the graph source without Graphviz. The script treats each backticked name like `fetch-pr` under `## Needs` in a skill's `SKILL.md` as a direct dependency. List each dependency by name there, even when you also give its path.

[`packs.yaml`](packs.yaml) lists each pack’s entry skills. The installer follows their `## Needs` sections to include dependencies. See the [installer README](packages/installer/README.md#maintain-packs) for adding packs, validating skill changes and releasing the installer.

## Regenerate workflow diagrams

Each workflow in [workflows.yaml](packages/utils/src/workflows.yaml) gets its own diagram, `assets/workflows/<workflow>.svg`. Edit that file to change stages, notes, skills, approvals or outcomes. A stage's `approval` text appears above a marker on the line to the next stage. Diagrams show the default run. If a workflow uses a skill only on request, list it under `omitted`.

To add a workflow, add an entry there with its stages in order. All diagrams share the same styling, and each skill's color comes from its layer folder. The workflow's `SKILL.md` must list its stages in the same `**Stage names and numbers** are fixed:` line that `solo-dev` uses.

Run these commands from the repo root with [Bun](https://bun.sh/) 1.5 or later. Install the dependencies once, and again when they change.

```bash
bun install --cwd packages/utils
packages/utils/src/generate-workflow-diagrams.ts
packages/utils/src/generate-workflow-diagrams.ts --check
```

The check runs locally without writing files. It flags stages that differ from the workflow's `SKILL.md`, unknown skills or ones that differ from its `## Needs` and missing, outdated or obsolete SVGs.

Scripts for developing this repo live in [`packages/utils`](packages/utils), a private package that is never published. After changing one, run `bun run check` there to check types, lint and formatting.
