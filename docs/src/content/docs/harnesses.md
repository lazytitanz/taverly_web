---
title: Supported harnesses
description: The coding harnesses Taverly runs, and the command each one uses.
---

Taverly runs each harness through its official CLI over the Agent Client Protocol. Install the CLI and sign in to it as its maker describes. Taverly finds it on your `PATH` and checks it in **Settings → Providers**.

| Harness | Made by | Command |
| --- | --- | --- |
| Google Antigravity | Google | `agy` |
| Claude | Anthropic | `claude-agent-acp` |
| Codex | OpenAI | `codex-acp` |
| Grok Build | xAI | `grok` |
| Cursor | Anysphere | `cursor-agent` |
| Any other ACP agent | Its own maker | The command you give it |

## Cursor

Cursor's CLI isn't on npm, so Taverly can run Cursor's own installer after you approve it. The installer works for your Windows account only and needs no administrator rights.

- **Sign in with Cursor** runs `cursor-agent login` and opens the page it gives. An API key works too.
- The CLI only works in folders it has been told to trust. Taverly asks the first time, like any other permission.
- Cursor doesn't report when its limits reset, so [Continue automatically](/docs/threads/#when-a-plan-runs-out) isn't offered for it.

## Other ACP agents

Any agent that speaks ACP can be added with **Add custom provider**. It gets Taverly's MCP tools like the built-in harnesses.

---

Claude is a trademark of Anthropic, PBC. Codex is a trademark of OpenAI. Grok is a trademark of xAI. Google Antigravity is a trademark of Google LLC. Cursor is a trademark of Anysphere, Inc. Taverly is not affiliated with or endorsed by any of these companies.
