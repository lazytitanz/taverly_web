---
title: Terminal
description: Your own Windows shell, in a tab beside the conversation.
---

Taverly's terminal runs real Windows shells in workspace tabs. It's yours alone: agents can't see it or type into it. They only see its output if you add it to a message with `@`.

## Open a terminal

In the workspace's **+** menu, or in an empty pane, choose **Terminal** to open your default shell. The arrow beside it lists the other shells installed, such as PowerShell and Command Prompt. Each one you open is a separate session.

A terminal starts in the thread's project folder, or in its worktree.

## Settings

**Settings → Terminal** controls:

- the default shell
- font size and scrollback
- the cursor's appearance
- whether closing a running terminal asks first (it does by default)

## Good to know

:::caution
A terminal runs as you, on this computer, without a sandbox. Anything you run there has the same access you do.
:::

- Search a terminal with <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>F</kbd>. Move focus to the tabs with <kbd>Ctrl</kbd> <kbd>F6</kbd>.
- Pasting several lines asks first, unless the program accepts pasted blocks.
- Links in the output aren't clickable, because a program can put any address behind any text.
- After Taverly restarts, terminal tabs come back but their shells don't. Nothing is run again.
- PowerShell 7 is found when it's installed in Program Files. The Microsoft Store version isn't listed yet.
