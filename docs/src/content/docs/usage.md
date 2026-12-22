---
title: Usage
description: See what's left on the plans that report it, the tokens behind it and what they would cost.
---

**Settings → Usage** shows how much of each harness's plan you've used. It has three views.

## Limits

What's left of each plan's allowances, drawn to one scale, and when each comes back. Allowances that are running low are highlighted.

Each harness reports its limits in its own way, and some report more than others. Taverly shows what the harness reports and doesn't guess.

## Tokens

Tokens by day and by harness, and how many of them came from the cache.

## Cost

What the same tokens would cost at each provider's public API prices.

:::note
This is an estimate for comparison, not a bill. What you actually pay depends on your plan.
:::

Use **Export** to save the figures.

## Why some providers show less

Taverly works with each harness only through its official CLI. It never opens another app's sign-in or credential files, and never uses your sign-in to contact a provider itself. Checking whether you're signed in and reading your usage both go through the CLI too.

So Taverly can only show limits that a harness's CLI shares. If a CLI doesn't share them, the Limits view says so rather than estimating.

| Harness | Limits |
| --- | --- |
| Claude | Shown, as reported by Claude |
| Codex | Shown, as reported by Codex |
| Google Antigravity | Shown, as reported by its CLI |
| Grok Build | Shown for subscriptions, as reported by its CLI. Not available with an API key. |
| Cursor | Not shown. Cursor doesn't share your plan's limits with other apps. Check them in Cursor. Its CLI doesn't report tokens either, so Cursor turns aren't in Tokens or Cost. |
| Custom providers | Shown only if the harness reports them |

## Use outside Taverly

Tokens and Cost count the turns you run in Taverly. Work you do in a harness's own app or terminal isn't included.

For Claude Code and Codex, you can include it: turn on **Include Claude Code and Codex use outside Taverly** under Tokens or Cost. Taverly then reads token counts from the history those tools keep on your computer. The setting names the folders it reads.

It's off until you turn it on, and nothing is read while it's off. Turning it off again removes everything it brought in.

See also [When a plan runs out](/docs/threads/#when-a-plan-runs-out).
