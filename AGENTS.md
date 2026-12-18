# AGENTS.md

How to work on this repo: agent skills (`skills/`) and a Zed config (`zed-config/`). The skills must work in both Claude Code and Codex.

## Skill layout

```
skills/<layer>/<name>/
  SKILL.md            required
  agents/openai.yaml  Codex UI metadata: display_name, short_description, default_prompt
  CREDITS.md          only for skills copied from another repo
  scripts/            helper scripts, only if the skill needs them
```

Each skill sits in one layer, by what it uses:

- `shared/`: guidelines other skills read. Uses no other skill.
- `core/`: does one job. Uses only `shared` skills.
- `workflows/`: combines `core` skills into a bigger job. Uses `core` and `shared` skills.

A skill never uses one from its own layer or a higher one. A layer can get domain subfolders (`core/<domain>/<name>/`) once it's crowded; the `skills` CLI finds skills at most two folders below `skills/`.

- Name folders in `kebab-case`; `name:` in `SKILL.md` matches the folder.
- Skills that should run only when started by hand set `disable-model-invocation: true` in `SKILL.md` and `policy: allow_implicit_invocation: false` in `agents/openai.yaml`. Set both, so Claude Code and Codex behave the same.
- `shared` skills are read only by other skills, never started on their own: set `disable-model-invocation: true` and `user-invocable: false` in `SKILL.md`, and in `agents/openai.yaml` set `policy: allow_implicit_invocation: false`, leave out `default_prompt`, and make `short_description` say "Read by other skills. Don't start it by hand". Codex has no setting that blocks an explicit `$skill`, so it can still be started that way there.
- `core` skills run only when the user starts one by name (`/<skill>` in Claude Code, `$<skill>` in Codex), never from a plain-text request: set `disable-model-invocation: true` in `SKILL.md` and `policy: allow_implicit_invocation: false` in `agents/openai.yaml`. A `workflows` skill can still use them, but it reads the core skill's `SKILL.md` by path (see below) and follows it, since the model can't start them through a skill tool.
- `shared` skills are reusable: no file in a `shared` skill names another skill from this repo, including the skills that read it.
- A skill that builds on another skill from this repo reads it by relative path: `../<skill>/SKILL.md` (installs put every skill side by side), or else go up to this repo's `skills/` folder and read it at its layer path (for example `shared/<skill>/SKILL.md`). Don't write a fixed number of `../`: the depth changes when skills move into domain folders. That way it works installed, from the repo, and without the other skill registered.
- Add every new skill to its layer's table in `README.md`.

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
