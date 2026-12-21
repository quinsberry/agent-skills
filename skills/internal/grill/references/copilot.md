# GitHub Copilot

Use the question tool exposed by the current Copilot session.

- **Copilot CLI** — Use `ask_user` for one decision at a time. Include the number, decision and any blind spot in the prompt. When choices are supported, include the rationale or trade-off in each choice.
- **VS Code** — Use `askQuestions` when available. Group items within the tool’s limits. Include the number, decision and any blind spot in each question. Use option descriptions for trade-offs and the recommendation flag for the acceptance option when supported.

Allow free text when preset choices would steer the answer. Omit “Other” when the client supplies it. If the session has no compatible question tool, use the Markdown example.

### `ask_user` example for proposal 3

```json
{
  "question": "3. Keep a warning visible beside the editor until the draft saves successfully.",
  "choices": [
    "Accept proposal (Recommended) — Writers who miss the initial alert can still see that their edits are unsaved.",
    "A. Temporary notification — Keeps the editor clear but is easy to miss.",
    "B. Dismissible dialog — Interrupts typing and leaves no reminder once dismissed."
  ]
}
```

### `askQuestions` example for proposal 3

```json
{
  "questions": [
    {
      "header": "Save failure",
      "question": "3. Keep a warning visible beside the editor until the draft saves successfully.",
      "options": [
        {
          "label": "Accept proposal",
          "description": "Writers who miss the initial alert can still see that their edits are unsaved.",
          "recommended": true
        },
        {
          "label": "A. Temporary notification",
          "description": "Keeps the editor clear but is easy to miss."
        },
        {
          "label": "B. Dismissible dialog",
          "description": "Interrupts typing and leaves no reminder once dismissed."
        }
      ]
    }
  ]
}
```
