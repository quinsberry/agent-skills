# Repo utilities

Scripts for developing this repo. The package is private and never published.

You need [Bun](https://bun.sh/) 1.5 or later. Run the commands below from the repo root. Install the dependencies once, and again when they change.

```bash
bun install --cwd packages/utils
```

## Skill dependency graph

Regenerate [`assets/skill-dependencies.svg`](../../assets/skill-dependencies.svg), or focus on one skill and everything it needs. This also needs [Graphviz](https://graphviz.org/).

```bash
packages/utils/src/skill-graph.ts > assets/skill-dependencies.svg
packages/utils/src/skill-graph.ts --check
packages/utils/src/skill-graph.ts address-pr-comments > /tmp/address-pr-comments.svg
```

`--check` fails if the skills, layers or arrows in the committed graph differ from the `SKILL.md` files. It writes nothing and doesn't need Graphviz.

Use `--dot` to print the graph source without Graphviz. The script treats each backticked name like `fetch-pr` under `## Needs` in a skill's `SKILL.md` as a direct dependency. List each dependency by name there, even when you also give its path.

The [skills README](../../skills/README.md#dependencies) shows the graph and explains how to read it.

## Workflow diagrams

Each workflow in [`workflows.yaml`](src/workflows.yaml) gets its own diagram, `assets/workflows/<workflow>.svg`. Edit that file to change stages, notes, skills, approvals or outcomes. A stage's `approval` text appears above a marker on the line to the next stage. Diagrams show the default run. If a workflow uses a skill only on request, list it under `omitted`.

To add a workflow, add an entry there with its stages in order. All diagrams share the same styling, and each skill's color comes from its layer folder. The workflow's `SKILL.md` must list its stages in the same `**Stage names and numbers** are fixed:` line that `solo-dev` uses.

```bash
packages/utils/src/generate-workflow-diagrams.ts
packages/utils/src/generate-workflow-diagrams.ts --check
```

The check runs locally without writing files. It flags stages that differ from the workflow's `SKILL.md`, unknown skills or ones that differ from its `## Needs` and missing, outdated or obsolete SVGs.

## Checks

After changing a script or a skill, run `bun run check` in `packages/utils`. It checks types, lint and formatting, runs the tests, validates skill metadata, dependencies and links under `skills/`, then checks that the skill graph and workflow diagrams are up to date.

The validator rejects unknown dependencies and directions forbidden by the [layer table](../../AGENTS.md#layers-and-invocation). It reads direct dependencies from `## Needs` using the same parser as both diagram generators.

An inline code span naming another repo skill (for example `plan`, `/plan` or `$plan`) in a skill or its Markdown references triggers a warning if the dependency is undeclared. Check whether the skill actually reads that dependency. A recommendation for the user can stay undeclared. Review prose and decision ownership manually.
