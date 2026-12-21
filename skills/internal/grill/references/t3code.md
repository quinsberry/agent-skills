# T3 Code

For selectable decisions, use the question tool available in the current session. Include the number, decision and any blind spot in the prompt. Let the client supply “Other”.

- With `request_user_input` in Plan mode, group up to three questions per call. Use a stable snake_case ID, a header of at most 12 characters and two or three short options with trade-offs in their descriptions.
- With `request_user_input_async`, put the prompt in `title` and the trade-offs in the option strings. Omit `options` for free text.

When presenting proposals for written feedback and inline HTML is available, use `html_preview` followed by `html_render`. Keep each numbered proposal and blind spot visible. Put its rationale and lettered alternatives in a closed `<details>` section with a specific summary such as “Why warn before overwriting?” Keep open questions and their options visible. Collect replies in chat. Present each item only once.

Use inline Markdown when neither interface fits.

### `request_user_input_async` example for proposal 3

```json
{
  "questions": [
    {
      "title": "3. Keep a warning visible beside the editor until the draft saves successfully.",
      "options": [
        "Accept proposal (Recommended) — Writers who miss the initial alert can still see that their edits are unsaved.",
        "A. Temporary notification — Keeps the editor clear but is easy to miss.",
        "B. Dismissible dialog — Interrupts typing and leaves no reminder once dismissed."
      ]
    }
  ]
}
```
