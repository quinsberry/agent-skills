# AGENTS.md

Skills must work in Claude Code and Codex. When creating or updating them, follow the [Agent Skills specification](https://agentskills.io/specification.md) with the extensions below. Consult it as needed.

For upstream reviews, compare the [last reviewed revision](https://github.com/agentskills/agentskills/blob/217be548739f21d6008915c29aefe320ea1a90af/docs/specification.mdx) with the [current source](https://github.com/agentskills/agentskills/blob/main/docs/specification.mdx). Update affected rules and tests, then refresh the revision link.

## Layers and invocation

| Layer | Purpose | Allowed repo dependencies | Direct invocation |
| --- | --- | --- | --- |
| `internal` | Reusable guidance or steps only other skills read | None | Never |
| `core` | One job a user might reasonably start independently | `internal` | By name only |
| `workflows` | Combine core skills into a larger job | `core`, `internal` | By name or plain text unless restricted |

### Responsibility boundaries

Give each decision one owner. Choose the layer by asking who needs the result and who decides what happens next.

- **Internal** provides a reusable rule or operation, such as asking questions, fetching a PR or committing a supplied tree. Choose this layer even for commands when only another skill consumes the result or a workflow always serves users better. Work from supplied inputs and constraints. Return the result or blocker. Never name another repo skill, including a caller, or assume a surrounding sequence.
- **Core** owns one standalone job. Define its inputs, scope, permitted side effects, required confirmations and result. Describe prerequisites as facts or decisions the job needs. If one fails, explain what changed and what it affects. Keep suggestions separate from settled decisions. Never name a workflow, assume earlier or later stages, or tell the caller what to do next.
- **Workflows** own stage names and order, transitions, approval gates between jobs, recovery, delivery and the final report. Route suggestions and blockers to the right job. Use declared inputs and results. If a job needs to pause or resume, make that part of its public contract. Never rely on private headings or step numbers, repeat a skill's process or bypass its safeguards.

For example, a planning skill can leave a library suggestion open when it has no bearing on the outcome. Only a workflow knows whether to revisit it during implementation. If the library choice is itself the requested decision, planning can settle it.

Check a change against two cases. Would the core skill still work with only its declared dependencies installed? Could a caller reorder or omit other jobs without changing this skill? If either answer is no, move the assumption to its owner or make the missing input explicit.

### Invocation

Keep invocation limits consistent in `SKILL.md` and `agents/openai.yaml`.

- **By name only** means `/<skill>` in Claude Code or `$<skill>` in Codex. Plain-text requests never start core skills directly. Set `disable-model-invocation: true` in frontmatter and `allow_implicit_invocation: false` under YAML `policy` for core skills and name-only workflows. Keep `default_prompt` for all non-internal skills.
- **Internal skills** use both restrictions plus `user-invocable: false` in frontmatter. Omit `default_prompt` and set `short_description: "Read by other skills. Don't start it by hand"`. Codex cannot block explicit `$skill` calls.
- **Workflows accepting specific plain-text requests** allow implicit invocation. Describe accepted requests in both files and enforce them in the workflow instructions.

## Layout and dependencies

Use `skills/<layer>/<name>/`. Match frontmatter `name` to the kebab-case folder. Crowded layers may add one domain folder, e.g. `core/<domain>/<name>/`. CLI discovery allows at most two directories between `skills/` and the skill. Use `core/shared/` for core skills shared across workflow domains. Add new skills to their layer's table in `skills/README.md`. List new workflows in the root `README.md` too.

- `SKILL.md` is required. Keep the process and output contract here.
- `agents/openai.yaml` holds Codex UI metadata under `interface` (`display_name`, `short_description`, `default_prompt` as applicable).
- Add `scripts/` only for needed helpers.

Read repo dependencies directly, never through a skill tool. Workflows can read core skills this way regardless of direct invocation restrictions. Try `../<skill>/SKILL.md` for side-by-side installs. Otherwise ascend to the repo's `skills/` folder and use the layer path, e.g. `internal/<skill>/SKILL.md`. Never hardcode the ascent depth. This works without registration.

List each direct repo dependency under `## Needs`. Reserve backticks there for skill names, paths and placeholders. The installer treats every backtick-quoted token matching `[a-z0-9-]+` as a dependency, even `main`. A suggestion that the user invoke a skill separately creates no dependency. Check warnings about undeclared references against the layer rules before changing the list. Never add a forbidden dependency to silence a warning.

Core skills and workflows may consult optional external user and project skills under their invocation rules. Internal skills may describe selection but never load them.

## References and adaptation

Put bulky or conditional details (schemas, lookup tables) and tool- or host-specific details in `references/` (e.g. commands in `references/github.md` and `references/gitlab.md`). In `SKILL.md`, specify when to read each file by relative path. Adding a host should require only a new reference and its pointer, leaving callers unchanged.

Create a tool reference only when the skill needs one. Multiple skills may have `references/jira.md` if each has tool-specific guidance of its own. Give each fact one owner. Other skills use its result and never read its references directly. Ticket skills may name trackers in `SKILL.md` only in the reference list.

Write standalone instructions and install everything needed. Reword and restructure freely. Change rules in place and remove superseded instructions. For adaptations, credit contributors and link original work in `CREDITS.md`. Put applicable license and copyright notices in a collapsible section below the credits.

## Packs and repo scripts

Define packs in `packs.yaml`. Put the primary workflow first for pack detection. Include other entries only for direct installation. The installer resolves `## Needs` and computes `all` from configured packs. Never hardcode actual pack names or skill counts in installer code or tests.

After moves, renames or deletions, update all affected references, including instruction paths and pack entries. See the [installer README](packages/installer/README.md) for development and releases.

Keep repo development utilities in `packages/utils/src/`. The package is private and never published.

## Workflow diagrams

Each workflow in `packages/utils/src/workflows.yaml` gets one diagram. Update its entry when stages, skills, approval point or outcome change. Match stage names and order to `SKILL.md`. Account for all direct `## Needs`, including internal skills. Exclude transitive dependencies. Diagrams show the default run. Mark conditional skills `optional` and request-only skills `omitted`.

## Checks

Run every applicable check. Run `bun install` in each affected package first if needed.

- **Skill edits** — Run `bun run check` in `packages/utils`. Manually check `agents/openai.yaml` for duplicate keys.
- **Utility script edits** — Run `bun run check` in `packages/utils`.
- **Skill additions, moves, renames, deletions or changes to `## Needs`** — From the repo root, run `packages/utils/src/skill-graph.ts > assets/skill-dependencies.svg` (needs Graphviz). Then run `bun run check` in both `packages/utils` and `packages/installer` with Bun 1.5 or later.
- **`packs.yaml` edits** — Run `bun run check` in `packages/installer` with Bun 1.5 or later.
- **Diagram updates** — With `packages/utils` dependencies installed, run `packages/utils/src/generate-workflow-diagrams.ts` then `packages/utils/src/generate-workflow-diagrams.ts --check` from the repo root. Include generated SVGs, remove obsolete ones and update alt text and captions in the root `README.md` as needed. See the [utilities README](packages/utils/README.md) for details.

## Commits

Create a new branch for each task and open a PR from it. Use Conventional Commits matching `git log` (`feat(<skill>): ...`, `docs: ...`).
