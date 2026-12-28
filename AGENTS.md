# AGENTS.md

The agent skills in `skills/` must work in both Claude Code and Codex.

## Agent Skills specification

Follow the [Agent Skills specification](https://agentskills.io/specification.md) when creating or updating skills. Consult it as needed. Preserve the Claude Code and Codex extensions described below.

After any skill edit, run `bun run check` in `packages/utils`. Check `agents/openai.yaml` for duplicate keys manually.

When reviewing upstream changes, compare the [last reviewed revision](https://github.com/agentskills/agentskills/blob/217be548739f21d6008915c29aefe320ea1a90af/docs/specification.mdx) with the [current source](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx). Update affected rules and tests, then refresh the revision link.

## Skill layout

```
skills/<layer>/<name>/
  SKILL.md            required
  agents/openai.yaml  Codex UI metadata: display_name, short_description, default_prompt
  CREDITS.md          contributors, source links and applicable notices for adapted skills
  scripts/            helper scripts, only if the skill needs them
  references/         extra docs the skill reads only when it needs them, only if it has any
```

`references/` holds detail that would bloat `SKILL.md` or that only some runs need: per-host commands (`references/github.md`, `references/gitlab.md`), long schemas, lookup tables. `SKILL.md` says when to read each file, and reads it by a path relative to its own folder. A reference file is part of its skill: other skills never read it directly.

Keep a skill's process and its output contract in `SKILL.md`, and the parts that change per tool or host in `references/`. That way a new host is a new reference file, and no caller changes.

Several skills can each have a reference for the same tool, such as `references/jira.md`. Each holds only what its own skill does with that tool. Give every fact one owner: if two skills need it, one of them owns it and the other uses its result. Add the file only when the skill has something specific to say about the tool. In the ticket skills, `SKILL.md` never names a tracker except in the list that points to its references.

Each skill sits in one of three layers: `internal`, `core` or `workflows`. A skill never uses one from its own layer or a higher one. These layer rules govern dependencies within this repository. Core skills and workflows may also consult optional user and project skills outside this repository under their invocation rules. Internal skills can describe how to select that guidance but never load it themselves.

To choose between `internal` and `core`, ask: is there a real chance the user starts this skill on its own, instead of the workflow or core skill that uses it? Yes → `core`. No → `internal`. A building block whose output only another skill reads (a JSON file, a fetched checkout) or that a workflow always covers better belongs in `internal`, even when it runs commands.

### All skills

- Name folders in `kebab-case`; `name:` in `SKILL.md` matches the folder.
- A layer can get domain subfolders (`core/<domain>/<name>/`) once it's crowded. Keep at most two directories between `skills/` and the skill folder so the CLI can discover it.
- `core/shared/` holds core skills that workflows from more than one domain use.
- To use another skill from this repo, read its `SKILL.md` by relative path: `../<skill>/SKILL.md` (installs put every skill side by side), or else go up to this repo's `skills/` folder and read it at its layer path (for example `internal/<skill>/SKILL.md`). Don't write a fixed number of `../`: the depth changes when skills move into domain folders. That way it works installed, from the repo, and without the other skill registered.
- List every skill it uses in a `## Needs` section. The pack installer reads each backtick-quoted lowercase word there as a skill name, so put backticks only around skill names, paths and placeholders. A word like `main` in backticks creates a dependency on a skill named `main`.
- Every limit on how a skill can be started is set in both files, `SKILL.md` and `agents/openai.yaml`, so Claude Code and Codex behave the same.
- Add every new skill to its layer's table in `README.md`.

### Skill packs

- Define packs in `packs.yaml`. List the primary workflow first because the installer uses it to detect the pack. Include other entry skills only when users should get them directly. The installer resolves dependencies from `## Needs` and computes `all` from the configured packs.
- When renaming, moving or deleting a skill, update affected references, including paths in skill instructions and entry names in `packs.yaml`. Keep actual pack names and skill counts out of installer code and tests.
- After adding, moving, renaming or deleting skills, changing `## Needs` or editing `packs.yaml`, run `bun run check` in `packages/installer` with Bun 1.5 or later. Run `bun install` there first if needed. See [the installer README](packages/installer/README.md) for development and release instructions.

### Repo scripts

Scripts and utilities for developing this repo go in `packages/utils/src/`, a private package that is never published. Run `bun install` in `packages/utils` first if needed. After changing a script there, run `bun run check` in that folder.

### Workflow diagrams

Each workflow in `packages/utils/src/workflows.yaml` gets its own diagram. Update that file when a diagrammed workflow's stages, skills, approval point or outcome change. Stage names and order must match the workflow's `SKILL.md`. Show every skill under its `## Needs`, including internal ones, but not the skills those use in turn. Put skills that run only when needed under `optional`. The diagram shows the default run, so list skills used only on request under `omitted`.

After installing the `packages/utils` dependencies, run `packages/utils/src/generate-workflow-diagrams.ts` and `packages/utils/src/generate-workflow-diagrams.ts --check` from the repo root. Remove obsolete SVGs and update the diagrams' alt text and captions in `README.md` when needed. Include the generated SVGs in the change.

### `internal`

Guidelines and building blocks that only other skills read: how to write or ask, and small steps such as fetching a PR or making a commit.

- Uses no other skill.
- Names no other skill from this repo in any of its files, not even the skills that read it, so it stays reusable.
- Is never started on its own, only read by other skills:
  - `SKILL.md`: `disable-model-invocation: true` and `user-invocable: false`.
  - `agents/openai.yaml`: `policy: allow_implicit_invocation: false`, no `default_prompt`, and `short_description: "Read by other skills. Don't start it by hand"`.
  - Codex has no setting that blocks an explicit `$skill`, so it can still be started that way there.

### `core`

Does one job that the user may want to start on its own.

- Uses only `internal` skills.
- Runs only when the user starts it by name (`/<skill>` in Claude Code, `$<skill>` in Codex), never from a plain-text request:
  - `SKILL.md`: `disable-model-invocation: true`.
  - `agents/openai.yaml`: `policy: allow_implicit_invocation: false`, and keep `default_prompt`.
- `workflows` skills can still use it by reading its `SKILL.md`. The model can't start it through a skill tool.

### `workflows`

Combines `core` skills into a bigger job.

- Uses `core` and `internal` skills, by reading their `SKILL.md`, never through a skill tool.
- Can be started by name or from a plain-text request. To make one start only by name, set the same two settings as `core`.

## Adapting skills

Write each skill as a standalone set of instructions. Rework the wording and structure freely. When behavior changes, edit the rule where it appears and remove anything it supersedes. Keep everything the skill needs in the install.

For skills adapted from other work, name the contributors and link to their original work in the skill's `CREDITS.md`. Include applicable license and copyright notices in a collapsible section below the credits.

## Commits

Conventional Commits, matching `git log` (`feat(<skill>): ...`, `docs: ...`). Commit straight to `main`.
