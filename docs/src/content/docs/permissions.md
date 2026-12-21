---
title: Permissions
description: Choose how much an agent may do without asking, and answer its requests.
---

Agents ask before doing things their harness considers sensitive, such as running commands or changing files outside the project. Each thread's **permission mode** decides which of those requests come to you.

## Permission modes

| Mode | What happens |
| --- | --- |
| **Ask every time** | Agents pause for your answer whenever their harness asks for permission. |
| **Auto-approve safe operations** | Reading, searching and known checks inside the project go ahead. Anything sensitive still asks. |
| **Full access** | Operations go ahead without asking, where the provider supports it. Secrets always ask. |

A thread inherits its project's mode unless you choose another for it. Change it from the shield button in the composer.

Not every harness supports every mode. If a harness doesn't support the mode you chose, it runs in the closest stricter one. Full access only takes effect once you've confirmed it.

## Answering a request

A request appears above the composer. It shows what the agent wants to do, such as the exact command, and whether Taverly considers it safe or sensitive.

| Button | Effect |
| --- | --- |
| **Allow once** | This operation runs. The next similar one asks again. |
| **Allow for this session** | Similar operations go ahead until the session ends. |
| **Always allow in this project** | Similar operations go ahead in this project from now on. |

You can also deny it, and the agent is told.

## Secrets

When an agent needs a secret, such as an API key, it asks for it by name. You enter it, and Taverly keeps it in its secret vault on your computer. Taverly asks again before a tool uses a secret, whatever the thread's mode.
