---
title: Connect your harnesses
description: Install a harness's CLI, sign in, and choose which of its models Taverly offers.
---

Taverly runs the coding harnesses that are installed and signed in on your computer. Manage them in **Settings → Providers** (<kbd>Ctrl</kbd> <kbd>,</kbd>).

## The Providers page

The page lists your harnesses in two groups:

- **Connected:** each one's account and default model. Select one to open its page.
- **Not connected:** what's missing, such as **CLI missing**, with a **Set up** button.

**Add custom provider** connects any other agent that speaks ACP.

## Set up a harness

Setting up takes two steps.

1. **Install its official CLI.** For some harnesses Taverly can run the official installer for you. It shows you the exact command first, and only runs it after you approve.
2. **Sign in to your own account.** Use the harness's own sign-in. Where it signs in through a web page, Taverly opens that page for you.

See [Supported harnesses](/docs/harnesses/) for the command each one uses.

## A harness's page

Each harness has a page with three parts:

- **Account:** who it's signed in as, with **Test connection** and **Disconnect**.
- **Models:** every model the harness offers. Choose the default, and which models appear in the model picker.
- **Installation:** the CLI's version, its ACP adapter and the command Taverly runs.

## Updates

Taverly checks once a day for newer versions of CLIs and adapters you installed with npm: Claude, its ACP adapter, Codex and Grok Build. When one is out, a yellow dot appears on the Settings button and beside the harness.

On the harness's page, **Update** shows the exact npm command and runs it after you approve. **Skip this version** hides it until a newer one comes out.

CLIs installed another way, such as Claude Code's own installer, update themselves and aren't checked. Neither are Cursor and Google Antigravity.

Each check asks the public npm registry about those packages by name, without any account or machine details. Turn it off with **Check for CLI updates** at the bottom of the Providers page.

:::tip
Signing in to a harness's desktop or web app doesn't sign in its CLI. If a harness shows as not connected, sign in from its page in Taverly.
:::
