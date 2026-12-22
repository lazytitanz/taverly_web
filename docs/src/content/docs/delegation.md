---
title: Subagents and delegation
description: Let an agent hand parts of a task to agents on other providers, and follow them as they work.
---

An agent in a thread can hand part of its task to a **subagent**: another agent, on the same harness or a different one, working in a thread of its own. The agent that delegated is the **parent**.

## How delegation works

1. You ask the parent for something, as usual.
2. The parent decides to split the work, and starts one or more subagents through Taverly's [`delegate_task`](/docs/mcp-tools/#delegation) tool. It chooses each subagent's harness, instructions and title.
3. Each subagent works on its own. The parent can wait for them or carry on with something else.
4. When a subagent finishes, its result goes back into the parent's conversation automatically.

Subagents follow their thread's [permission mode](/docs/permissions/), so they still ask before doing anything sensitive.

## Worktrees

A subagent can share the project folder with its parent, or work in its own [Git worktree](https://git-scm.com/docs/git-worktree), a separate copy of the project on its own branch. Worktrees let several agents change the same files at once without getting in each other's way. You review and combine their changes afterwards.

### What a worktree separates

A worktree keeps agents' **file changes** apart. It isn't a security boundary.

- **It's a separate checkout.** Taverly creates it in the project's `.taverly-worktrees` folder, on a new branch, from a commit. Uncommitted changes and ignored files, such as `.env` files and installed dependencies, aren't in it.
- **It shares the repository.** History, branches and Git settings are shared with the main project folder. A Git command run in a worktree can change branches the other folders use.
- **It sets the permission boundary.** For a thread in a worktree, Auto-approve treats only the worktree folder as inside. Reaching anywhere else asks, even the main project folder. See [What counts as safe](/docs/permissions/#what-counts-as-safe).
- **It doesn't contain the agent.** Approved commands still run as you, with the same access to your computer and the network as anywhere else. See [What permission modes don't do](/docs/permissions/#what-permission-modes-dont-do).
- **Taverly's tools aren't limited to it.** Agents can still use Taverly's [MCP tools](/docs/mcp-tools/), for example to list worktrees. Reading another thread's conversation asks you first. See [Other conversations and previews](/docs/permissions/#other-conversations-and-previews).

## Follow the subagents

When a turn starts subagents, the parent's message shows a card with their count and status. Open it to see the **Subagents** tab beside the conversation:

- Each subagent's harness, model, worktree, how long it has been running and its status.
- Filters for **All**, **Active**, **Completed** and **Needs attention**. A subagent that's waiting for an approval or an answer stands out.
- Select one to read its own conversation and tool calls as it works, without leaving the parent thread.

## Questions from subagents

A subagent can ask its parent a question, and the parent can answer it, using Taverly's [question tools](/docs/mcp-tools/#questions-and-secrets).
