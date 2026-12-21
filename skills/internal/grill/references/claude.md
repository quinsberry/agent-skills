# Claude Code

Use `AskUserQuestion` when available. Follow the active tool’s limits for questions per call and options per question. Split between items, keeping each decision’s options together.

- Use a short topic header (up to 12 characters). Include the item number, decision and any blind spot in the question.
- Use concise labels and put the rationale or trade-off in each option’s description.
- Use single selection for mutually exclusive choices. Omit “Other” when the client supplies it. Ask free-text questions in Markdown if the tool requires options.

### `AskUserQuestion` example for proposal 3

```json
{
  "questions": [
    {
      "header": "Save failure",
      "question": "3. Keep a warning visible beside the editor until the draft saves successfully.",
      "options": [
        {
          "label": "Accept proposal (Recommended)",
          "description": "Writers who miss the initial alert can still see that their edits are unsaved."
        },
        {
          "label": "A. Temporary notification",
          "description": "Keeps the editor clear but is easy to miss."
        },
        {
          "label": "B. Dismissible dialog",
          "description": "Interrupts typing and leaves no reminder once dismissed."
        }
      ],
      "multiSelect": false
    }
  ]
}
```
