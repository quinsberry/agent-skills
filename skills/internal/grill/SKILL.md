---
name: grill
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
disable-model-invocation: true
user-invocable: false
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Word each question so "yes" accepts your recommended answer.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it; don't ask the user for anything you could look up yourself. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.

## Presenting decisions

_Local addition, not in the upstream skill._

Use these rules in place of the question format and mandatory recommendation above. Follow the caller's scope and completion rules.

Before each round, challenge the premise. Look for missing requirements, failure cases and assumptions that could change the outcome. Check the facts and add any decisions you uncover to the tree. Order the frontier by how much would change if the user disagreed, highest impact first. Defer anything that depends on an open answer.

- **Propose a choice** when the evidence supports one. Lead with the action, explain why it fits in a sentence, and give meaningful alternatives with their trade-offs.
- **Ask directly** when a recommendation would require guessing the user's goals or preferences. Explain what hinges on the answer and leave it open.

Number each item and letter its alternatives. In Markdown, use this format.

> **1. Keep drafts on this device.** This avoids sending unpublished text to the server.
>
> **A. Sync drafts to the account** so people can switch devices, at the cost of handling conflicting edits.
>
> **2. Who should see a published entry?** The audience determines which access rules we need.

Keep numbers stable across rounds. Accept clear shorthand such as `1A` for alternative A on item 1 alone. Leave unanswered items open and clarify ambiguous replies. If an answer changes, revisit only affected decisions and drop branches that no longer apply.

Start each subsequent round with one line summarizing what the user settled and what remains open. Include unanswered items that still belong on the frontier alongside newly unblocked ones.

## Asking with selects

_Local addition, not in the upstream skill._

Use `AskUserQuestion` in Claude Code or `request_user_input` in Codex when available. Fall back to the Markdown format above if the tool is unavailable or disabled.

- **Split the round to fit the tool.** Keep the same order and numbering across calls. Tool limits apply to each call, not the whole round.
- **Make each item self-contained.** The dialog may hide the chat. Name the decision in the question and put the rationale and trade-offs in the option descriptions. Keep headers within 12 characters and labels to 1–5 words.
- **Put the proposal first.** Mark it "(Recommended)" and offer real alternatives. For a simple yes/no decision, state the proposal in the question so "Yes" accepts it.
- **Keep open questions neutral.** Omit the recommendation and use free text when preset choices would steer the answer. If the tool cannot ask for free text alone, ask that free-text item in Markdown. Never add an "Other" option when the tool provides one.
