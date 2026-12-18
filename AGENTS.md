# AGENTS.md

How to work on this repo: agent skills (`skills/`) and a Zed config (`zed-config/`). The skills must work in both Claude Code and Codex.

## Skill layout

```
skills/<name>/
  SKILL.md            required
  agents/openai.yaml  Codex UI metadata: display_name, short_description, default_prompt
  CREDITS.md          only for skills copied from another repo
  scripts/            helper scripts, only if the skill needs them
```

- Name folders in `kebab-case`; `name:` in `SKILL.md` matches the folder.
- Skills that should run only when started by hand set `disable-model-invocation: true` in `SKILL.md` and `policy: allow_implicit_invocation: false` in `agents/openai.yaml`. Set both, so Claude Code and Codex behave the same.
- A skill that builds on another skill from this repo reads it by relative path (`../<skill>/SKILL.md`), so it keeps working when installed on its own without the other one registered.
- Add every new skill to the table in `README.md`.

## Copied skills

Some skills are copies of skills from other repos (`grill`, `think-first`). They're copied, not linked, so each install of this repo is complete on its own.

**Copying one in:**

1. Copy the upstream folder's files word for word into `skills/<name>/`.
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
