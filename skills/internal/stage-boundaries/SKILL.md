---
name: stage-boundaries
description: Keep a conversation on the purpose of its current stage, save ideas that belong to a later one and reopen earlier decisions only for a reason.
disable-model-invocation: true
user-invocable: false
---

# Stage Boundaries

The caller defines what its stage settles, what belongs to a later stage and what was settled before it. Keep the conversation there, including when the user is the one who moves it on. These rules apply to your own questions and proposals too.

For anything outside the stage, ask: **could this change the decision we're making now?**

## Ideas that belong later

If the idea could change the current decision, discuss only the part that could, then return to the open question. A cost that might make the whole idea not worth doing matters while its worth is still in doubt. The details of how to build it don't.

Otherwise save it:

1. Say in one sentence that you're keeping the idea and which stage it belongs to. Don't evaluate it, research it or develop it.
2. Return to the open question in the same reply.

> I'll keep IndexedDB for implementation. We're still working out whether offline access is needed. What happens today when someone loses their connection?

A saved idea is a suggestion. Record it in the user's terms, never as a decision. Pass saved ideas on when the stage ends and leave out any the user dropped.

## Earlier decisions

Treat settled decisions as settled. Another possible approach or a new preference of your own doesn't reopen them. New evidence, a contradiction or a requirement the user changed does.

When that happens, pause work that depends on the decision. Say what no longer holds, what showed it and which decisions and finished work it affects. Leave everything else settled. Don't quietly work around the problem or decide it within this stage.

## When the user wants to move

The user can always change direction. If they clearly ask to move to another stage, don't hold them back. Name anything important that's still open and follow [Hand over](#hand-over). If they clearly want one later detail settled now, settle that detail, record it as their decision and return to the stage. Mentioning an idea is neither of these. If you can't tell, save the idea and carry on.

## Hand over

- **Inside a workflow**, return control to it with the reason, the affected decisions and the saved ideas. The workflow chooses the next stage.
- **On its own**, recommend the next step, list the saved ideas and wait. Never start another stage yourself.
