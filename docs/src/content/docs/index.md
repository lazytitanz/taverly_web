---
title: What is Taverly?
description: Taverly is a desktop workspace that runs the coding agents you already use side by side.
---

Taverly is a desktop app that brings your coding agents into one workspace. It runs the official command-line tools for Google Antigravity, Claude, Codex, Grok Build and Cursor, signed in to your own accounts, and lets you work with all of them from one window.

:::note[Coming soon to Windows]
Taverly is being tested on Windows now. These docs describe the app as it is today, and details may change before the first release.
:::

## What you can do with it

- **Choose a model per thread.** Every thread has its own model and reasoning level, from any harness you've connected.
- **Hand work to other agents.** An agent can split a task and give parts of it to subagents on other providers, each in its own Git worktree if you like. Their results come back into the conversation.
- **Review where the work happens.** Files, diffs, a browser preview and your own terminal open in tabs beside the conversation.
- **Decide what runs without asking.** Each thread has a permission mode. Sensitive operations show the exact command before they run.
- **See what's left on each plan.** The Usage page shows each provider's limits, the tokens behind them and what they would cost at API prices.

## How it works

Taverly talks to each harness over the [Agent Client Protocol](https://agentclientprotocol.com) (ACP), the same way an editor would. Every harness keeps its own sign-in and sends prompts and code to its own model provider. Taverly adds no AI subscription of its own and needs no Taverly account.

In return, Taverly gives every agent the same set of tools over the [Model Context Protocol](https://modelcontextprotocol.io) (MCP): delegating to other agents, opening previews, asking you questions and requesting secrets. See [MCP tools](/docs/mcp-tools/).

Your projects, threads and settings are stored on your computer, and [backed up](/docs/backups/) there every day.

## Next steps

- [Requirements and availability](/docs/availability/)
- [Connect your harnesses](/docs/connect-harnesses/)
