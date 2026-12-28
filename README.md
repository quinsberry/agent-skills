<h1 align="center">
  <img alt="Agent skills" src="assets/agent-skills-logo-any.svg" width="320">
</h1>

The agent skills I use with Claude Code and Codex. Use a workflow for the whole job, or a single skill for one step.

## Install

You need Node.js 26 or later.

```bash
npx @quinsberry/agent-skills
```

This is a thin wrapper around the official [skills CLI](https://github.com/vercel-labs/skills), which does the actual installing, updating and removing. The wrapper adds packs, so each workflow comes with every skill it needs.

Pick one or more packs from the menu, or name one with `npx @quinsberry/agent-skills add <pack>`:

| Pack | For |
|---|---|
| `solo` | Local development and commits |
| `team` | Branches, pull requests and reviews |
| `product` | Product Owner: epics, stories, tasks, bugs and spikes |

Install for the current project (`-p`) or globally (`-g`). Use the same command to [update or remove packs](packages/installer/README.md#usage). You can also [install without packs](skills/README.md#install-without-packs), using the official skills CLI or symlinks.

## Choose a workflow

### Development

- **[`solo-dev`](skills/workflows/solo-dev/SKILL.md)**: make a change on your current branch. Leaves the reviewed edits unstaged for you to check.

  <details>
  <summary>See how solo-dev runs</summary>

  ![solo-dev in five stages. 1, Exploration: explore, only if needed. 2, Planning: plan, then refine only if needed. You approve the scope plan. 3, Implementation: implement. You approve the implementation plan before any edits. 4, Review: review-changes. 5, Summary: edits left unstaged for you to check.](assets/workflows/solo-dev.svg)

  </details>

- **[`team-dev`](skills/workflows/team-dev/SKILL.md)**: make a change on a feature branch. Opens a PR that's ready for review.

  <details>
  <summary>See how team-dev runs</summary>

  ![team-dev in seven stages. 1, Exploration: explore, only if needed. 2, Planning: plan, then refine only if needed. You approve the scope plan. 3, Implementation: implement. You approve the implementation plan before any edits. 4, Review: review-changes. 5, Commit: the internal skills generate-commit-text and git-commit. 6, Pull request: create-pr. 7, Summary: PR open and ready for review.](assets/workflows/team-dev.svg)

  </details>

- **[`commit-changes`](skills/workflows/commit-changes/SKILL.md)**: commit what you have with a Conventional Commits message.

Two PR skills start only by name: [`review-pr`](skills/core/engineering/review-pr/SKILL.md) reviews someone else's PR, and [`address-pr-comments`](skills/core/engineering/address-pr-comments/SKILL.md) works through the review comments on yours, then commits the changes and posts the replies you approve. The PR skills need the [`gh`](https://cli.github.com/) CLI, signed in, and support only GitHub for now.

### Product owners

- **[`start-initiative`](skills/workflows/start-initiative/SKILL.md)**: turn your own idea or a stakeholder's request into a standalone ticket or an epic with stories, tasks, bugs and spikes. It can also end in a clear "no". You don't need the code.

  <details>
  <summary>See how start-initiative runs</summary>

  ![start-initiative in six stages. 1, Discovery: the internal skill ticket-tracker looks for existing tickets, and explore runs only if needed. 2, Definition: plan. You approve the definition. 3, Tickets: write-tickets. 4, Review: review-tickets and the internal skill approve-tickets. You approve the tickets before anything is published. 5, Publish: publish-tickets. 6, Summary: tickets ready for the team.](assets/workflows/start-initiative.svg)

  </details>

- **[`update-tickets`](skills/workflows/update-tickets/SKILL.md)**: change tickets the team already has, or add a ticket to an existing epic.

  <details>
  <summary>See how update-tickets runs</summary>

  For work in progress, it recommends a comment, an edit with a comment once the team agrees, or a follow-up ticket. Finished tickets stay untouched.

  ![update-tickets in five stages. 1, Impact: the internal skill ticket-tracker reads the tickets and finds others the change affects. You approve the scope except for simple editorial fixes. 2, Draft changes: write-tickets. 3, Review: review-tickets for substantial changes and the internal skill approve-tickets for all changes. You approve the new text before anything is applied. 4, Publish: publish-tickets, only if there are new tickets. 5, Summary: results and follow-ups.](assets/workflows/update-tickets.svg)

  </details>

Tickets are saved as Markdown files or published to Jira. The Jira steps haven't been tested on a live Jira yet.

## Start a workflow

Start a workflow in plain text or by name:

| Where | Example |
|---|---|
| Plain text | Use solo-dev to add dark mode |
| Claude Code | `/solo-dev add dark mode` |
| Codex | `$solo-dev add dark mode` |

It runs the skills it needs for you. To run one of those yourself, such as `plan` or `implement`, call it by name: plain text won't start it.

`solo-dev` and `team-dev` ask for your approval twice before any edits: first for what to build, then for how to build it. The product workflows ask before they publish or change a ticket. See [how each workflow behaves](skills/README.md#workflows).

## Learn more

- [All skills](skills/README.md): every workflow, core and internal skill, and how they depend on each other.
- [Pack installer](packages/installer/README.md): commands, updates, removal, adding packs and releases.
- [Repo utilities](packages/utils/README.md): regenerate the skill graph and workflow diagrams.
- [Contributor rules](AGENTS.md): how skills are structured and checked.
