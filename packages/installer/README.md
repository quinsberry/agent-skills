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

### Remove

Review the names before confirming removal. Removing a pack preserves skills shared with remaining packs but can include skills you installed separately. Removing individual skills can break workflows.

**`remove all` removes every tracked skill from this repository in the selected scope**, including standalone skills outside the packs. Untracked files and other sources are excluded.

### Upgrade the solo and team packs

The `development` pack and its `dev` workflow replace the `solo` and `team` packs. In each scope where you installed them:

1. Run `npx @quinsberry/agent-skills remove`, choose **Individual skills** and select `solo-dev` and `team-dev`.
2. Run `npx @quinsberry/agent-skills update` to refresh the skills they shared.
3. Run `npx @quinsberry/agent-skills add development`.

Update saved prompts to use `dev`. There are no aliases. Unlike `solo-dev`, `dev` always works on a new branch and opens a PR.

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

From `packages/installer`, set the release version in `package.json`, then run the checks and inspect the package contents.

```bash
bun install --frozen-lockfile
bun run check
npm pack --dry-run
```

The `prepack` script builds the executable. Verify the archive includes the executable, this README and the third-party notices. Once the catalog is available on `main` and the release is ready, run `npm publish` with an account authorized for the `@quinsberry` scope. The package is configured for public access.
