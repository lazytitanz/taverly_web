---
title: Threads and messages
description: Write to an agent, point it at files, pick its model, and answer its questions.
---

A thread is one conversation with one agent in one project. Threads are listed in the sidebar under their project. Search projects and threads with <kbd>Ctrl</kbd> <kbd>K</kbd>.

## Choose the model

The model picker sits in the composer, under your message. It groups models by harness, with your favourites first, and shows the reasoning levels each model supports beside it. Models without levels say so.

The choice belongs to the thread. Switching to another harness's model means the next turn in this thread runs on that harness.

## Point at a file with @

Type `@` in any message box to list the project's files and folders, then keep typing to narrow it down.

- <kbd>↑</kbd> and <kbd>↓</kbd> move, <kbd>Enter</kbd> or <kbd>Tab</kbd> chooses, and <kbd>Esc</kbd> closes the list.
- Add a line range after the name to point at part of a file, for example `@api.ts:42-60`.
- The file becomes one piece of the message. Deleting, undoing, copying and pasting treat it as a whole.
- Ignored files, and files that hold secrets, aren't listed.

You can also use the **@** button above an open file, or **Reference in conversation** in the file list. If lines are selected, they're included.

:::note
A reference is the file's path, relative to the folder the agent works in. It points the agent at the file but doesn't give it any access the agent didn't already have.
:::

## Write while an agent works

You can start writing your next message while a turn is still running.

## Questions during a turn

An agent can stop part way through a turn and ask you up to eight questions. The questions appear above the composer. They can offer one choice, several choices, or a written answer.

Answer them and the agent carries on in the same turn. If you skip them, the agent is told, and goes on without your answer.

## When a plan runs out

If a turn fails because the model's allowance is used up, a small tab on the composer says so and when the allowance resets.

**Continue automatically** picks the thread back up a minute after the reset, once. If Taverly is closed at that moment, it continues the next time you open it. If the provider refuses again, the tab comes back and nothing repeats.

Some providers don't say when their limits reset. Then the tab shows their own message and there's no button.
