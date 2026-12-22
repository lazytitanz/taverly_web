---
title: MCP tools
description: The tools Taverly gives every agent over the Model Context Protocol.
---

Taverly runs an MCP server that every connected agent can use, whatever its harness. These are the tools it offers. Agents call them; you don't need to.

## Delegation

| Tool | What it does |
| --- | --- |
| `orchestrator_capabilities` | Lists the harnesses and models available for delegation. |
| `delegate_task` | Starts a subagent with instructions, a title and a role, sharing the project folder or in its own worktree. Can wait for it or return straight away. |
| `await_delegations` | Waits for all, any or specific subagents to finish. |
| `task_status` | Reports the progress of the agent's own subagents. |
| `task_cancel` | Stops one of the agent's own subagents and its turn. |

See [Subagents and delegation](/docs/delegation/).

## Threads and worktrees

| Tool | What it does |
| --- | --- |
| `create_threads` | Creates new threads in the current project. |
| `tav_thread_read` | Reads a thread's details and recent messages, with secrets redacted. |
| `tav_thread_send` | Sends a message into another thread and starts its turn. |
| `tav_worktree_list` | Lists the project's Git worktrees. |
| `tav_worktree_handoff` | Creates a worktree and moves a thread into it. |

An agent can read and message its own thread and the subagents it started. Any other conversation asks you first, unless you mentioned it with `@`, which lets the agent read it for that turn. See [Other conversations and previews](/docs/permissions/#other-conversations-and-previews).

## Browser and devices

| Tool | What it does |
| --- | --- |
| `preview_open` | Opens a web address in the browser preview. |
| `preview_navigate` | Changes a preview tab's address or width. |
| `preview_status` | Lists the preview tabs the agent may see. |
| `preview_snapshot` | Reads a page's title, headings, links, form fields and visible text. |
| `preview_screenshot` | Takes a picture of a preview tab, with the page's console errors. |
| `preview_close` | Closes a preview tab. |
| `device_list` | Lists test devices. |
| `device_open_url` | Opens an address on a test device. |
| `device_action` | Reloads, rotates or resizes a test device. |
| `html_render` | Shows a small HTML card in the conversation. |

Agents can see and control the tabs their own thread opened. Other tabs ask you first. See [What agents can do](/docs/browser/#what-agents-can-do).

## Questions and secrets

| Tool | What it does |
| --- | --- |
| `ask_user` | Asks you questions during a turn. Offered to harnesses that don't have their own way to ask. |
| `ask_parent` | Lets a subagent ask its parent a question. |
| `answer_subagent_question` | Lets a parent answer a subagent's question. |
| `request_secret` | Asks you for a secret by name. See [Secrets](/docs/permissions/#secrets). |

The terminal isn't among these tools: agents can't use [your terminal](/docs/terminal/).
