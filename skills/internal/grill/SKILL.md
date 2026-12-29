---
name: grill
description: Help the user settle related decisions in rounds by checking facts, testing assumptions and explaining trade-offs.
disable-model-invocation: true
user-invocable: false
---

# Grill

Follow the caller’s scope and completion rules. Find the facts yourself and let the user make the decisions.

## Work in rounds

Map the problem as a **design tree**. Each decision branches into the choices that depend on it. Mark what the user has already settled. Explore only branches that matter to the caller’s decision.

The **frontier** is every open decision whose prerequisites are settled. If a question depends on another answer in the same round, save it for a later round.

1. Before each round, challenge the premise and check for blind spots. Which assumptions lack evidence? What requirements might be missing? What could fail or be expensive to undo? Could a simpler approach avoid the problem? Look up facts directly by default. You may delegate research when useful. Add findings to the tree only when they could change a decision.
2. Present the whole frontier in one round. Order choices by how much would change if the user disagreed, highest impact first. Wait for the user’s answers before starting the next round.
3. Update the tree after each round. Clarify ambiguous replies and leave unanswered questions open. If an answer changes, revisit only the choices it affects and drop branches that no longer apply.
4. Recompute the frontier. Start each subsequent round with one line summarizing what’s settled and what remains open. Include unanswered questions that still apply alongside newly unblocked ones.

Stop when the caller’s completion condition is met, including an early stop. Otherwise finish when the frontier is empty, the relevant facts have been checked and no decision rests on a silent assumption. Follow the caller’s confirmation rules before acting.

## Present each choice

- **Default to a proposal** when evidence supports one. Lead with the numbered action, explain why it fits in one sentence, then list meaningful alternatives with their trade-offs.
- **Ask an open question** when a proposal would require guessing the user’s goals or preferences. Explain what hinges on the answer. Offer neutral options or use free text alone if preset choices would steer the answer.

For either type, flag a material risk or overlooked requirement as **Blind spot** directly below the action or question. Explain the consequence before the user chooses. Skip the callout when there’s no such finding.

Keep item numbers stable across rounds. Letter the alternatives to a proposal or the options for an open question. A reply like `1A` selects the first alternative for item 1 alone. Leave every other unanswered item open.

### Example round

The user has already chosen local storage and wants to prevent silent data loss.

**1. Warn before overwriting a newer draft.**

**Blind spot** — Two tabs can edit the same draft. A stale tab could silently overwrite newer edits.

A warning lets the writer review both versions before choosing which to keep.

- **A. Make the second tab read-only** — Prevents conflicting edits but forces writers to switch tabs.
- **B. Save a separate copy** — Preserves both versions but leaves writers to reconcile them later.

**2. How long should we keep unpublished drafts?**

The retention period affects both recovery and privacy on shared devices.

- **A. Keep until deleted or published** — Writers can resume at any time, but old drafts stay on the device.
- **B. Delete after 30 days of inactivity** — Limits how long drafts remain exposed, but writers may lose work after a long break.

**3. Keep a warning visible beside the editor until the draft saves successfully.**

**Why keep it visible?** If local storage is full, writers who miss a brief alert could close the tab believing their work is safe.

**Alternatives**

- **A. Show a temporary notification** — Leaves the editor uncluttered but is easy to miss.
- **B. Require writers to dismiss a dialog** — Gets their attention immediately but interrupts typing and leaves no reminder once dismissed.

## Present the round

Before the first round, read only the reference for the host displaying the conversation. Use the first match, regardless of the underlying model.

- [T3 Code](references/t3code.md)
- [GitHub Copilot](references/copilot.md)
- [Claude Code](references/claude.md)
- [Codex](references/codex.md)

Make each item understandable on its own. Preserve order and numbering if a round spans multiple prompts.

- **Selectable proposal** — Use the numbered statement as the prompt. Offer “Accept proposal (Recommended)” first, with the rationale in its description. Letter only the alternatives and include their trade-offs. Use the host’s recommendation marker when available.
- **Open question** — Ask directly with neutral options or free text. Omit the acceptance option.
- **Blind spot** — Keep it visible in the prompt, even when other details are collapsed.

Only an explicit reply or submitted selection settles an item. A preselected option, dismissal or silence leaves it open.

If the host is unknown or its tools can’t present an item faithfully, show that item inline in Markdown as in the [example round](#example-round). Never drop a choice to fit a tool.
