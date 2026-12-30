# @quinsberry/agent-skills

Install and manage packs from [quinsberry/agent-skills](https://github.com/quinsberry/agent-skills) for Claude Code and Codex. You need Node.js 26 or later. The package includes the [skills CLI](https://github.com/vercel-labs/skills).

## Usage

```bash
npx @quinsberry/agent-skills              # Install or manage packs
npx @quinsberry/agent-skills add          # Pick one or more packs
npx @quinsberry/agent-skills add development  # Branches, pull requests and reviews
npx @quinsberry/agent-skills add product      # Product Owner: epics, stories, tasks, bugs and spikes
npx @quinsberry/agent-skills add all          # All packs currently offered
npx @quinsberry/agent-skills list
npx @quinsberry/agent-skills update
npx @quinsberry/agent-skills remove       # Pick packs or individual skills
npx @quinsberry/agent-skills remove development
npx @quinsberry/agent-skills remove all   # Every tracked installation from this repo
```

Choose the current project (`-p`) or global installation (`-g`). Each scope is managed across agents.

### Add

Adding a pack skips skills already present in that scope. To install existing skills for another agent, use the [official CLI directly](https://github.com/quinsberry/agent-skills/blob/main/skills/README.md#install-without-packs). Career and interview skills are outside the current packs.

### Update

Updates refresh installed skills and ask before adding missing skills. Choosing All never subscribes you to future packs.

Skills deleted from this repository stay installed and are listed at the end. Add `--prune` to [remove them](#prune-deleted-skills).

### Remove

Review the names before confirming removal. Removing a pack preserves skills shared with remaining packs but can include skills you installed separately. Removing individual skills can break workflows.

**`remove all` removes every tracked skill from this repository in the selected scope**, including standalone skills outside the packs. Untracked files and other sources are excluded.

### Run without prompts

Use `--yes` in shell scripts, CI/CD pipelines and other automation. No terminal is needed. The first `--yes` lets `npx` download the installer without asking.

```bash
npx --yes @quinsberry/agent-skills add development -g --yes --agent codex claude-code
npx --yes @quinsberry/agent-skills update -g --yes --agent codex claude-code --prune
npx --yes @quinsberry/agent-skills remove development -g --yes
```

| Flag | Works with | Effect |
| --- | --- | --- |
| `-y`, `--yes` | `add`, `update`, `remove` | Confirms every change, including missing dependencies. Requires `-g` or `-p`, plus pack names or `all` for `add` and `remove`. |
| `-a`, `--agent <names...>` | `add`, `update` | Chooses the agents for newly installed skills and dependencies. Existing skills keep their agents. |
| `--prune` | `update` | Removes unmodified skills deleted from this repository. |
| `--bypass-audit` | `add`, `update` | Installs without checking security audits. |

`--agent` takes every name up to the next flag, so put pack names before it. It accepts the [official CLI’s agent names](https://github.com/vercel-labs/skills/blob/main/docs/agents.md#supported-agents), or `'*'` for all. Pass it in CI. Without it, the official CLI targets the agents it detects, or every supported agent if it finds none. The official CLI also picks the installation method, which is a symlink by default.

Failures exit with a non-zero code. Run the same command again to finish an interrupted run. If a skill fails for only some agents, the error shows only its first failure. The next run treats that skill as installed, so check every agent you asked for and add the skill where it’s missing with the [official CLI](https://github.com/quinsberry/agent-skills/blob/main/skills/README.md#install-without-packs).

### Security audits

The official CLI checks skills against [skills.sh](https://skills.sh) audits and asks before installing a skill with findings. Its own `--yes` accepts those findings, even critical ones.

This installer’s `--yes` doesn’t. Before changing anything, it installs the skills it would add or update into a temporary folder and reads their audit results. If any skill has a finding, the run stops and nothing changes. Installed skills that aren’t changing don’t block a run.

**`--bypass-audit` turns the check off for the whole run.** Skills can direct agents to run commands with your permissions, so review the findings on skills.sh before using it. Avoid leaving it in unattended jobs, where it would also hide new findings.

### Prune deleted skills

`update --prune` updates installed skills and adds missing dependencies first. It removes deleted skills only if both succeed. Without `--yes`, it asks before removing anything.

It keeps a deleted skill and explains why if the skill has local changes, was renamed locally, came from a specific branch or tag, or can’t be verified. Kept skills don’t cause a failure. Untracked skills and other sources are never touched.

### Limits

- **Renamed main workflows aren’t replaced.** The installer recognizes a pack by its first skill. If that skill is renamed in this repository, `--prune` removes the old one without installing its replacement. Run `add <pack> --yes` with the same scope before `update --prune`.
- **Missing audits don’t block installation.** The official CLI reports no findings if skills.sh is unreachable, has no audit for a skill or auditing is turned off. `DO_NOT_TRACK` and `DISABLE_TELEMETRY` turn it off, as does the official CLI’s configuration.
- **Updates can overwrite local changes.** Only `--prune` checks for them. If an edited skill changes in this repository, `update` replaces your version.
- **Some unmodified skills can’t be verified.** Projects need the original commit recorded in `skills-lock.json`. Global installations need the Git tree hash in the official CLI’s lock file. Extra files such as `.DS_Store` count as local changes.

### Upgrade the product pack

Run `npx @quinsberry/agent-skills update` and accept the missing skills. Verify that `update-tickets`, `write-tickets` and `review-tickets` are installed before removing the old `update-stories`, `write-stories` and `review-stories` copies individually in the same scope. Update saved prompts to use the new names. There are no aliases.

## Run locally

Contributors need Bun 1.5 or later. From the repository root, run the following commands.

```bash
cd packages/installer
bun install
bun run check
bun run build
node dist/cli.mjs --help
```

To manage another project, change to its directory and run `node /absolute/path/to/packages/installer/dist/cli.mjs`.

The local build reads the live catalog from GitHub’s `main` branch, just like the published CLI. The catalog must exist there first. Use `bun run check` to validate unpublished changes in your checkout.

## Maintain packs

Edit [packs.yaml](https://github.com/quinsberry/agent-skills/blob/main/packs.yaml) at the repository root. Each pack needs a unique ID, a name, a description and a nonempty list of entry skills. The ID `all` is reserved.

```yaml
packs:
  - id: development
    name: Development
    description: Develop on a branch, open pull requests and handle reviews.
    skills: [dev, commit-changes, review-pr, address-pr-comments]
```

Put the primary workflow first. The installer detects a pack by looking for that workflow in the official CLI’s inventory. It reads that inventory each time and keeps no separate installation history. List additional skills directly when they should accompany the workflow. The installer follows backtick-quoted skill names in each `## Needs` section recursively and deduplicates shared dependencies.

After adding, moving, renaming or deleting skills, update affected references and pack entries. Check paths in prose manually. Renaming a skill does not migrate existing installations.

Run `bun run check` in `packages/installer` after changing skills or pack definitions. It checks types, lint and formatting, then runs tests against synthetic examples and the local catalog. The catalog check validates discovery depth, folder names against frontmatter, pack entries and dependency chains for every skill, including standalone skills.

## Build and release

Changes to skills or pack definitions reach users through GitHub’s `main` branch. Publish a new npm version when the installer code or its packaged dependencies change.

Bun builds a minified Node.js executable in `dist/cli.mjs`. It bundles the prompts, YAML parser and ZIP reader. The official `skills` CLI remains a separate runtime dependency. Each build generates `dist/THIRD-PARTY-NOTICES.txt` from the packages that contribute code to the bundle. If a package lacks a license file, the build stops and identifies the package.

To release, commit your changes on `main` and sign in with `npm login` to an account authorized for the `@quinsberry` scope. Then run from `packages/installer`:

```bash
bun run release --dry-run  # Test everything without publishing
bun run release            # Pick patch, minor or major
bun run release minor      # Or name it, or pass a version such as 1.0.0
```

The script:

1. Stops if you’re not on `main`, have uncommitted changes, are behind `origin/main` or the version already exists.
2. Runs the checks, builds the package, then installs and runs it from a temporary folder.
3. Shows any unpushed commits and asks before publishing. npm versions are permanent.
4. Publishes to npm. It then commits the new version, tags it `installer-v<version>` and pushes both, along with your unpushed commits.

If anything fails before npm accepts the package, the script restores `package.json` and you can run it again. If a git step fails after that, finish the commit, tag and push by hand.
