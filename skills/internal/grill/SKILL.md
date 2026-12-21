---
name: grill
description: Help the user settle related decisions in rounds by checking facts, testing assumptions and explaining trade-offs.
disable-model-invocation: true
user-invocable: false
---

# Grill

Follow the caller’s scope and completion rules. Find the facts yourself and let the user make the decisions.

## Work in rounds

Map the problem as a **design tree**. Each decision branches into the choices that depend on it. Mark what the user has already settled. Keep exploring until you and the user share an understanding of every relevant branch.

The **frontier** is every open decision whose prerequisites are settled. If a question depends on another answer in the same round, save it for a later round.

1. Before each round, challenge the premise. Look for missing requirements, failure cases and assumptions that could change the outcome. Look up facts directly by default. You may delegate research when useful. Add any decisions the evidence uncovers to the tree.
2. Ask the whole frontier in one round. Order questions by how much would change if the user disagreed, highest impact first. Wait for the user’s answers before starting the next round.
3. Update the tree after each round. Clarify ambiguous replies and leave unanswered questions open. If an answer changes, revisit only the choices it affects and drop branches that no longer apply.
4. Recompute the frontier. Start each subsequent round with one line summarizing what’s settled and what remains open. Include unanswered questions that still apply alongside newly unblocked ones.

Finish when the frontier is empty, every relevant branch has been explored, the facts have been checked and no decision rests on a silent assumption. Follow the caller’s confirmation rules before acting.

## Present each choice

- When evidence favors an option, lead with the proposed action. Explain why it fits in one sentence and describe meaningful alternatives with their trade-offs.
- When the answer depends on the user’s goals or preferences, ask directly. Explain what depends on the answer and leave the choice open.

Number questions consistently across rounds and letter the alternatives. Treat shorthand like `1A` as an answer to item 1 alone.

## Ask with native tools

Use `AskUserQuestion` in Claude Code or `request_user_input` in Codex when available. Split large rounds across calls to fit each call’s limits. Preserve order and numbering.

- Make each question understandable without the chat. Name the decision in the question and put reasons and trade-offs in option descriptions. Limit headers to 12 characters and labels to 1–5 words.
- Put a proposal first and mark it "(Recommended)". For a yes/no question, phrase it so "Yes" accepts the proposal.
- Keep open questions neutral. Use free text when preset choices would steer the answer. Omit "Other" when the tool provides it.

## Ask in Markdown

Use this format when the tool is unavailable or disabled, or for individual questions that need free text alone when the tool requires options.

> **1. Keep drafts on this device.** This avoids sending unpublished text to the server.
>
> **A. Sync drafts to the account** so people can switch devices, at the cost of handling conflicting edits.
>
> **2. Who should see a published entry?** The audience determines which access rules we need.
