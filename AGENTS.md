# AGENTS.md

How to work on this repo: agent skills (`skills/`) and a Zed config (`zed-config/`). The skills must work in both Claude Code and Codex.

## Skill layout

```
skills/<layer>/<name>/
  SKILL.md            required
  agents/openai.yaml  Codex UI metadata: display_name, short_description, default_prompt
  CREDITS.md          only for skills copied from another repo
  scripts/            helper scripts, only if the skill needs them
  references/         extra docs the skill reads only when it needs them, only if it has any
```

`references/` holds detail that would bloat `SKILL.md` or that only some runs need: per-host commands (`references/github.md`, `references/gitlab.md`), long schemas, lookup tables. `SKILL.md` says when to read each file, and reads it by a path relative to its own folder. A reference file is part of its skill: other skills never read it directly.

Keep a skill's process and its output contract in `SKILL.md`, and the parts that change per tool or host in `references/`. That way a new host is a new reference file, and no caller changes.

Each skill sits in one of three layers: `internal`, `core` or `workflows`. A skill never uses one from its own layer or a higher one. These layer rules govern dependencies within qstack. Core skills and workflows may also consult optional user and project skills outside qstack under their invocation rules. Internal skills can describe how to select that guidance but never load it themselves.

To choose between `internal` and `core`, ask: is there a real chance the user starts this skill on its own, instead of the workflow or core skill that uses it? Yes → `core`. No → `internal`. A building block whose output only another skill reads (a JSON file, a fetched checkout) or that a workflow always covers better belongs in `internal`, even when it runs commands.

### All skills

- Name folders in `kebab-case`; `name:` in `SKILL.md` matches the folder.
- A layer can get domain subfolders (`core/<domain>/<name>/`) once it's crowded. The `skills` CLI finds skills at most two folders below `skills/`.
- To use another skill from this repo, read its `SKILL.md` by relative path: `../<skill>/SKILL.md` (installs put every skill side by side), or else go up to this repo's `skills/` folder and read it at its layer path (for example `internal/<skill>/SKILL.md`). Don't write a fixed number of `../`: the depth changes when skills move into domain folders. That way it works installed, from the repo, and without the other skill registered.
- Every limit on how a skill can be started is set in both files, `SKILL.md` and `agents/openai.yaml`, so Claude Code and Codex behave the same.
- Add every new skill to its layer's table in `README.md`.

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

## Copied skills

Some skills are copies of skills from other repos (`grill`, `think-first`). They're copied, not linked, so each install of this repo is complete on its own.

**Copying one in:**

1. Copy the upstream folder's files word for word into `skills/<layer>/<name>/`.
2. Only change the frontmatter (the new `name:`, `disable-model-invocation`, and so on). Put any other change in its own section that starts with `_Local addition, not in the upstream skill._`. Never reword upstream text in place: the copy has to stay a clean diff against upstream.
3. Write `CREDITS.md`, starting with the source the copy is in sync with:

   ```markdown
   ---
   upstream:
     repo: owner/name
     path: path/to/skill/folder
     sha: <full commit sha>
   ---

   # Credits

   <who wrote it, license, what changed locally, and why it's copied in>
   ```

   That header is the only place the commit is recorded. Link upstream files by branch, not by commit, so the prose never needs updating.

**Updating one:**

1. `scripts/upstream.sh check` lists the upstream commits since each pinned `sha` (exit 1 when any skill is behind).
2. `scripts/upstream.sh diff <skill>` shows what upstream changed.
3. Merge the changes you want into `SKILL.md` by hand, keeping local additions intact. Skipping an upstream change is a local change too: note it in `CREDITS.md`.
4. Set `sha` to the `latest` commit that `check` printed, then run `check` again to confirm.

The script needs `gh` (signed in) and `jq`. It only reads and never writes.

## Commits

Conventional Commits, matching `git log` (`feat(<skill>): ...`, `docs: ...`). Commit straight to `main`.
