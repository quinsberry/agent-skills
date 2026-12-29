---
name: scope-boundaries
description: Keep questions and proposals within the supplied scope, preserve suggestions and flag decisions that no longer hold.
disable-model-invocation: true
user-invocable: false
---

# Scope Boundaries

Use the caller's scope and agreed decisions. Apply the same test to your own questions and proposals as to the user's ideas.

## Keep the discussion focused

For a detail outside scope, ask whether it could change the decision at hand. Discuss only the part that could. For example, a storage limit might rule out offline access even when choosing a storage library is outside scope.

Otherwise, acknowledge the suggestion briefly and return to the open question. Don't research, evaluate or develop it.

> I'll keep IndexedDB as a suggestion. What happens today when someone loses their connection?

Keep suggestions in the user's terms, separate from decisions. Include them in the result, even if work stops early. Drop any the user withdraws. Record explicit user choices as decisions, even if they concern other work. A choice alone doesn't authorize action or replace a required confirmation.

## When something changes

- **An agreed decision no longer holds.** New evidence, a contradiction or a changed requirement can invalidate a decision. A different approach you prefer cannot. Pause dependent work. Report what changed, why, which decisions and finished work it affects and what remains valid. Revisit only affected choices within scope. Return any blocker outside scope to the caller.
- **The user asks to change the job.** If the request goes beyond scope, pause and report what they want and what remains open. Don't start the new work or treat the request as approval for other actions. If the intent is unclear, keep the idea as a suggestion and continue.
