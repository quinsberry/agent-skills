---
name: grill
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
disable-model-invocation: true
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

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it; don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.

## Asking with selects

_Local addition, not in the upstream skill._

If your harness has a tool that shows the user questions with selectable options, ask each round with it instead of the text format above. In Claude Code that's `AskUserQuestion`; in Codex it's `request_user_input`. If neither is available, or the tool says it's off in this mode, use the text format.

- **Split the round to fit the tool.** Fill each call with as many questions as the tool takes (4 for `AskUserQuestion`, 3 for `request_user_input`) and send the calls one after another. It's still one round: questions within a round never depend on each other.
- **Recommended answer first.** Make it the first option, with "(Recommended)" at the end of its label. Add 1–3 real alternatives, as many as the tool allows. Never add an "Other" option; the tool adds a free-text one itself. A question with no natural choices becomes "Yes (Recommended)" / "No".
- **Each question stands on its own.** The dialog may hide the chat, so name what you're asking about in the question itself, keep it to one sentence, and put the trade-offs in each option's description. If a round needs more background than that, give it in a short message before the first call.
- **Short labels.** Keep each header at 12 characters or fewer, and each option label at 1–5 words.
