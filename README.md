# qstack

The agent skills and editor config I use. The skills work in Claude Code and Codex.

## Skills

### Shared

Guidelines other skills read. They use no other skill.

| Skill | What it does |
|---|---|
| [`grill`](skills/shared/grill/SKILL.md) | Interview you a round of numbered questions at a time, each with a recommended answer, until a plan has no open decisions. Asks with the harness's option selects when it has them. A copy of Matt Pocock's `grilling`; only other skills read it, it can't be started on its own |
| [`think-first`](skills/shared/think-first/SKILL.md) | Guidelines against common LLM mistakes: think before acting, keep it simple, make surgical changes, verify. A copy of `karpathy-guidelines`; only other skills read it, it can't be started on its own |

### Core

Each does one job. They use only shared skills.

| Skill | What it does |
|---|---|
| [`generate-commit-text`](skills/core/engineering/generate-commit-text/SKILL.md) | Write a Conventional Commits message for the staged changes, or the unstaged ones when nothing is staged. Never commits |
| [`implement`](skills/core/engineering/implement/SKILL.md) | Do what you asked for, code or not: fill the gaps with `grill`-style questions, show a plan and wait for approval, do the work following `think-first`, and run the checks. Doesn't review its own code. Never commits |
| [`review-candidate`](skills/core/interview/review-candidate/SKILL.md) | Turn a technical interview transcript (`.docx` or `.md`) into a hire/no-hire recommendation |
| [`review-changes`](skills/core/engineering/review-changes/SKILL.md) | Review a diff, branch, commit or uncommitted changes for bugs, risks, scale, missing tests and dead weight, reading the connected code (parallel sub-agents on big changes). Lists findings, changes nothing |
| [`work-history`](skills/core/career/work-history/SKILL.md) | Export and sanitize your work history into an inventory and a seniority analysis |

### Workflows

Combine core skills into a bigger job.

| Skill | What it does |
|---|---|
| [`address-pr-comments`](skills/workflows/address-pr-comments/SKILL.md) | Work through a PR's review comments one at a time, locally, and post replies only after approval |
| [`commit`](skills/workflows/commit/SKILL.md) | Commit your changes with a message from `generate-commit-text`, staging the task's files by path when nothing is staged |
| [`review-pr`](skills/workflows/review-pr/SKILL.md) | Review a GitHub PR with `review-changes`, draft terse inline comments, skip problems other reviewers already raised, and post only after approval. Has a drafts-only mode so another agent or model can run the review while the caller keeps the approval step |

The PR skills need the [`gh`](https://cli.github.com/) CLI, signed in.

### Install

The recommended way is the [`skills`](https://github.com/vercel-labs/skills) CLI. It asks which agents to install for:

```bash
# All skills
npx skills@latest add quinsberry/qstack

# Or only the ones you want
npx skills@latest add quinsberry/qstack --skill review-pr --skill review-changes --skill address-pr-comments
```

This copies the skills, so run it again to get updates.

To stay in sync with the repo instead, symlink the skills into your agent's skills folder and update with `git pull`:

```bash
git clone <this-repo> ~/qstack

# Claude Code
mkdir -p ~/.claude/skills
find ~/qstack/skills -name SKILL.md -exec dirname {} \; | xargs -I{} ln -s {} ~/.claude/skills/

# Codex
mkdir -p ~/.codex/skills
find ~/qstack/skills -name SKILL.md -exec dirname {} \; | xargs -I{} ln -s {} ~/.codex/skills/
```

## Zed config

[`zed-config/`](zed-config/README.md) holds a Zed setup that mirrors VS Code (keymap, Gruvbox Dark Hard theme, fonts) and an optional [project manager](zed-config/extensions/project-manager/README.md) built on shell scripts and `fzf`. Run `zed-config/install.sh` to link it into `~/.config/zed`.

## License

[MIT](LICENSE)
