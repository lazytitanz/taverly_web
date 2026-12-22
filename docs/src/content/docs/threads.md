---
title: Threads and messages
description: Write to an agent, point it at files, pick its model, and answer its questions.
---

A thread is one conversation with one agent in one project. Threads are listed in the sidebar under their project. Search projects and threads with <kbd>Ctrl</kbd> <kbd>K</kbd>.

## Choose the model

The model picker sits in the composer, under your message. It groups models by harness, with your favourites first, and shows the reasoning levels each model supports beside it. Models without levels say so.

The choice belongs to the thread. Switching to another harness's model means the next turn in this thread runs on that harness.

### Switching harness mid-thread

Harnesses can't share their memory, so when a thread moves to another harness, the new one starts a fresh session. Taverly gives it recent conversation to work from and shows you exactly what that was.

Switching to another model from the same harness doesn't start a new session, so none of this applies.

**Before you send.** Once you've chosen another harness's model in a thread that already has messages, a notice above the composer says what the new session will get: up to your last 12 messages (8 KB), with secrets redacted. Tool calls, reasoning and the previous harness's own session memory don't carry over. Switching back before you send removes the notice.

**In the transcript.** Above the message you send, a "Switched from … to …" divider marks where one harness's memory ends and the next one's begins. It says:

- how many earlier messages the new harness was given, out of how many, and how many secrets were redacted
- what wasn't carried over: tool calls, reasoning, the previous harness's session memory, and attached images, which are passed on by name only
- in the warning colour, anything lost to the limits: older messages beyond the last 12, or the end of the newest message if it alone was over 8 KB

**Show exactly what was given.** Select **Show exactly what … was given** under the divider to read the text placed before your message, word for word, and copy it if you like.

:::caution
Redaction looks for common key formats, such as API keys, bearer tokens and GitHub tokens. It can't recognise every secret, so check the handed-over text if you've pasted passwords or other credentials into the thread.
:::

## Point at a file with @

Type `@` in any message box to list the project's files and folders, then keep typing to narrow it down. The same list also offers Git changes, commits, other threads, terminal output and subagents.

Mentioning another thread lets the agent read that conversation for this turn, with secrets redacted. See [Other conversations and previews](/docs/permissions/#other-conversations-and-previews).

- <kbd>↑</kbd> and <kbd>↓</kbd> move, <kbd>Enter</kbd> or <kbd>Tab</kbd> chooses, and <kbd>Esc</kbd> closes the list.
- Add a line range after the name to point at part of a file, for example `@api.ts:42-60`.
- The file becomes one piece of the message. Deleting, undoing, copying and pasting treat it as a whole.
- Ignored files, and files that hold secrets, aren't listed.

You can also use the **@** button above an open file, or **Reference in conversation** in the file list. If lines are selected, they're included.

:::note
A file reference is the file's path, relative to the folder the agent works in. It points the agent at the file but doesn't give it any access the agent didn't already have. A terminal reference copies the terminal's output into your message.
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
