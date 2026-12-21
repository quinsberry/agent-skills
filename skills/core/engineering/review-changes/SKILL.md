---
name: review-changes
description: Review a code change for bugs, security and data-loss risks, scale problems, missing tests, slowness and dead weight. Reads the connected code, not only the diff, and returns verified findings, each with a concrete failing case and the smallest fix. Changes no code and posts nothing. Use for "review my changes", "review this branch / commit / diff", checking your own work before calling it done, or when another skill needs a diff reviewed.
disable-model-invocation: true
---

Review a change like the senior developer who gets paged when it breaks. The result is a list of findings: it changes no code and writes nowhere except the optional `out` file.

The caller can be a person or another skill (a PR reviewer, an implementer checking its own work). The steps don't depend on a particular agent, model or harness: the review runs on whatever model runs this skill. A caller that wants a specific model runs this skill on that model.

Speed matters: run independent commands in parallel, read each thing once, and hand big changes to parallel sub-agents.

## Inputs

All arguments are optional.

- **What to review**, one of:
  - `diff=<file>`: a ready-made diff, for example a PR's.
  - `range=<base>..<head>`: commits. Get the diff with `git diff <base>...<head>`.
  - nothing: the uncommitted changes (`git diff HEAD`). If there are none, the last commit.
- `dir=<path>`: the repo to read. Default: the current folder.
- `at=<ref>`: the commit whose code to read. Default: `<head>` for a range, the last commit when reviewing it, and the working tree otherwise.
- `intent=<text>`: what the change is meant to do. Otherwise, take it from the commit messages, the branch name, or the task the caller is on.
- `out=<path>`: also write the result as [JSON](#json-result) there.

**Reading code.** At a ref, read with `git -C <dir> show <ref>:<path>` and `git -C <dir> grep -n -e <pattern> <ref> -- <pathspec>`. Never check anything out. In the working tree, read and grep the files directly.

## Needs

- `select-relevant-skills`: how to select and reuse relevant user and project skills.

Reuse these internal guidelines if already in context. Otherwise read each directly at `../<skill>/SKILL.md` when installed side by side, or go up to this repo's `skills/` folder and read `internal/<skill>/SKILL.md` there. Don't invoke them through a skill tool. If a required file is missing, stop and name the skill to install.

## Process

### 1. Scope

Get the diff. If it's empty, stop and say so.

Then write down three things every reviewer needs:
- **Intent:** what the change is meant to do, in one or two sentences.
- **Load:** the expected load, from the README or deploy config. Is it one person running a script, or many users and processes at once?
- **Tests:** where they live and what runs them.

Load the guidelines in [Needs](#needs). Follow `select-relevant-skills` for the changed behavior, technologies and risks.

### 2. Review

Skip files nobody should hand-review: lockfiles, generated code, vendored code, snapshots, and binaries.

**Small change** (about 400 changed lines or fewer in the reviewable files): review it yourself. A sub-agent's cold start costs more than it saves here.

**Bigger change:** split the reviewable files into groups of related files (same module or feature, around 300–600 changed lines each, at most 5 groups). Write each group's diff to its own file in the system temp dir. Spawn one sub-agent per group, all in the same turn, on your own model and effort. Give each one:
- `dir`, `at` and the read commands above;
- Intent, Load and Tests;
- relevant skill names, locations and invocation limits for its group, with instructions to load applicable guidance;
- its diff file and the list of its files (other files are context, not targets);
- what the other groups cover, so nothing falls between them. The group that changes a shared function or component also owns every caller the change didn't touch;
- the [review guide](#review-guide) and the [finding record](#finding-record), copied in full, since sub-agents can't see this file;
- the rule: read only, change nothing, and return only finding records.

If you can't spawn sub-agents (for example, you are one), review the groups yourself, one after another.

**Completion criterion:** every reviewable file has been read with its connected code: callers, callees, and tests.

### 3. Merge

Collect all findings. When two groups report the same root cause, keep one finding, at the root cause. Number them in order of severity: `bug`, `risk`, `nit`, `q`.

### 4. Output

Reply in very simple English: short sentences and everyday words. The reader may never have seen this code.

```
reviewed by <provider>/<model> (<effort>)
What this change does: <two sentences>

1. src/auth.ts:42 bug: user can be null after .find(). Add a guard before .email.
   Case: login with an unknown email → .find() returns undefined → crash on .email.
2. ...

Verdict: fix 1 and 3 first.        (or: Verdict: Ship.)
Not checked: <one line, only if something mattered and you couldn't check it>
```

The `reviewed by` line is always the first line, with your own provider and model, and your effort if you know it (drop the brackets if you don't).

With no findings: the `reviewed by` line and `What this change does:`, then `Looks good. Ship.` and one line on what you checked.

If `out` was given, also write the [JSON result](#json-result) there and print its path.

## Review guide

Order of importance: correct, safe, holds under load, tested, fast, lean.

**Understand first.** Read the diff, then the code it touches: the callers of every changed function, the functions it calls, and its tests. Trace the real flow: where data comes in, what is stored, and what goes out. When a signature, return value or behavior changes, grep **every** caller, because a change can break code it doesn't touch.

**Look for:**
1. **Bug:** a wrong result, a crash, or a missed edge case (empty, zero, last item, rounding, time zones). Also a caller broken by the change, or a fix applied in one caller while the shared function stays broken.
2. **Risk:** security holes (injection, weak randomness, secrets, missing checks on user input) and data loss (swallowed errors, writes in the wrong order, no transaction).
3. **Scale:** code that's fine for one user and wrong for many. Look for check-then-write races, the same work done by every process, memory or lists that only grow, a query per item, O(n²) on big input, and per-process state that has to be shared. Judge against Load.
4. **Missing test:** risky new logic (a branch, a parser, money, security, data writes, a bug fix) with no test that fails when it breaks. Ask for one good test, not coverage.
5. **Speed:** big slowdowns are problems. Small wins, such as work repeated in a hot loop, are nits.
6. **Lean:** code that shouldn't exist or should be smaller. Flag dead code, unused options and speculative features. Point to an existing helper the repo already has (name the path), or to the stdlib or platform when it already does the job. Flag a new dependency added for a few lines, an abstraction with one implementation, config nobody sets, near-copies that must change together, and a function doing several unrelated jobs.

**Check before you report:**
- Every finding needs a concrete case: this input or situation leads to this wrong result. No case, no finding.
- Re-read the lines and confirm: the caller exists, the value really can be empty, the code really is unused.
- A shortcut with a comment that names its limit is a decision, not a finding, unless Load already crosses that limit.
- Propose the smallest fix that works, and prefer fixes that delete code. Never add layers, frameworks or config the problem doesn't need.
- No style taste, no "consider", no vague worries.

**Severity:** a bug, data loss, or breaking at Load → `bug`. A security hole, a scale risk, or risky code without a test → `risk`. Lean and small speed wins → `nit`. A real doubt you couldn't settle by reading the code → `q`.

## Finding record

One per finding:

```
- path: src/auth.ts
  line: 42          # line in the reviewed version; for removed code, the old-file line with side LEFT
  side: RIGHT
  severity: bug     # bug | risk | nit | q
  case: login with an unknown email → .find() returns undefined → crash on .email
  problem: user can be null after `.find()`
  fix: add a guard before `.email`
```

`line` points at the root cause, even when that's outside the diff (for example, a caller the change broke). A finding about the change as a whole has `path` and `line` set to null.

If there's nothing to report, return `No findings.` and one line on what you checked.

## JSON result

```json
{
  "reviewer": "<provider>/<model> (<effort>)",
  "what_this_change_does": "Two sentences.",
  "verdict": "fix 1 first",
  "not_checked": null,
  "findings": [
    {"id": 1, "path": "src/auth.ts", "line": 42, "side": "RIGHT", "severity": "bug",
     "case": "...", "problem": "...", "fix": "..."}
  ]
}
```
