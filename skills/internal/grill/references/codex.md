# Codex

Use `request_user_input` when available in the current mode. Follow the active schema if it differs from these defaults.

- Group up to three questions per call. Give each a stable snake_case ID and a header of at most 12 characters. Include the number, decision and any blind spot in the prompt.
- Offer two or three mutually exclusive options with short labels (1–5 words) and one sentence of rationale or trade-offs per description.
- Let the client supply “Other”. Use Markdown for free text alone or choices that exceed the option limit.

If only `request_user_input_async` is available, put the numbered prompt in `title` and include trade-offs in the option strings. Omit `options` for free text.

### `request_user_input` example for proposal 3

```json
{
  "questions": [
    {
      "id": "draft_save_failure",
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
      ]
    }
  ]
}
```
