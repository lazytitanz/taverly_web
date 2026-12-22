---
title: Permissions
description: Choose how much an agent may do without asking, and answer its requests.
---

Agents ask before doing things their harness considers sensitive, such as running commands or changing files outside the project. Each thread's **permission mode** decides which of those requests come to you.

:::caution
Permission modes decide what needs your approval. They don't sandbox agents, and neither do worktrees. See [What permission modes don't do](#what-permission-modes-dont-do).
:::

## Permission modes

| Mode | What happens |
| --- | --- |
| **Ask every time** | Agents pause for your answer whenever their harness asks for permission. |
| **Auto-approve safe operations** | Reading, searching and editing files inside the thread's folder go ahead, as do a few read-only checks. Anything else still asks. |
| **Full access** | Everything the harness asks about goes ahead without asking, where the harness supports this mode. Requests for a secret, or for another conversation or preview tab, still come to you. |

A thread inherits its project's mode unless you choose another for it. Change it from the shield button in the composer.

Not every harness supports every mode. If a harness doesn't support the mode you chose, it runs in the closest stricter one. Full access only takes effect once you've confirmed it.

A subagent can't have more access than the thread that started it.

### What counts as safe

The thread's folder is the project folder, or the thread's [worktree](/docs/delegation/#worktrees) if it has one. Auto-approve lets these through without asking:

- reading, listing and searching inside that folder
- editing files inside that folder
- read-only Git commands, such as `git status`, `git diff` and `git log`, and a TypeScript check (`tsc --noEmit`)

Everything else asks, including:

- running build or test scripts, since they run the project's own code
- deleting or moving files
- network commands and fetching from the web
- anything that reaches outside the folder, including through a symlink
- files that usually hold secrets, such as `.env` files and keys
- commands that chain or pipe several commands together

## What permission modes don't do

Permission modes decide which requests come to you. They aren't a sandbox.

- **Taverly only sees what a harness asks about.** Each harness decides what needs permission. Anything it does without asking, such as reading files it considers harmless, doesn't reach Taverly in any mode.
- **Approved work runs as you.** Commands run on your computer with your user account's access to your files, the network and your other programs. Taverly doesn't add a separate account, a container or a network block.
- **Full access removes the check.** It approves everything the harness asks about, including reaching outside the folder and reading `.env` files. Only requests for a secret, or for another conversation or preview tab, still ask.
- **Codex adds its own sandbox.** Codex is the only built-in harness with a sandbox of its own. Taverly sets its mode to match: `read-only` for Ask every time, `workspace-write` for Auto-approve and `agent-full-access` for Full access. Codex's documentation describes what each mode allows.

To keep an agent away from something, don't rely on the folder boundary alone. Keep secrets out of the project, and use Ask every time when you want to see each request.

## Answering a request

A request appears above the composer. It shows what the agent wants to do, such as the exact command, and whether Taverly considers it safe or sensitive.

| Button | Effect |
| --- | --- |
| **Allow once** | This operation runs. The next similar one asks again. |
| **Allow for this session** | Similar operations go ahead until the session ends. |
| **Always allow in this project** | Similar operations go ahead in this project from now on. |

You can also deny it, and the agent is told.

## Other conversations and previews

Agents can read Taverly's other conversations and use its preview tabs through Taverly's [MCP tools](/docs/mcp-tools/). Taverly decides these requests itself, in every permission mode.

- **Without asking:** an agent can use its own thread and the preview tabs it opened. It can also read the subagents it started, message them and see their tabs.
- **When you mention a thread:** picking a thread from the `@` menu lets the agent read it for that turn. It still asks before sending that thread a message.
- **Everything else asks:** other threads, including a subagent's parent and its siblings, threads in other projects, and preview tabs it didn't open.

The request shows who is asking, what they want to see or do, which project it's in and the agent's reason. Allowing it lasts for the current turn only, and seeing something is approved separately from changing it. Secrets are redacted from what an agent reads, but anything it reads goes to its model provider.

These rules cover Taverly's tools. They don't stop an agent from reading files on your computer, including Taverly's own data. See [What permission modes don't do](#what-permission-modes-dont-do).

## Secrets

When an agent needs a secret, such as an API key, it asks for it by name. You enter it, and Taverly keeps it in its secret vault on your computer. Taverly asks again before a tool uses a secret, whatever the thread's mode.
