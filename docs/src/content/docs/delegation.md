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

## Follow the subagents

When a turn starts subagents, the parent's message shows a card with their count and status. Open it to see the **Subagents** tab beside the conversation:

- Each subagent's harness, model, worktree, how long it has been running and its status.
- Filters for **All**, **Active**, **Completed** and **Needs attention**. A subagent that's waiting for an approval or an answer stands out.
- Select one to read its own conversation and tool calls as it works, without leaving the parent thread.

## Questions from subagents

A subagent can ask its parent a question, and the parent can answer it, using Taverly's [question tools](/docs/mcp-tools/#questions-and-secrets).
