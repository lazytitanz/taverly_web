---
title: Backups
description: How Taverly backs up your conversations, where it keeps them, and how to restore one.
---

Taverly backs up your conversations and attachments every day, and again before an update changes its database. **Settings → Backups** shows every backup it has, and restores them.

:::caution[Backups are private, and not encrypted]
A backup holds everything in your conversations: your prompts, agents' replies, tool output, and the images you attached. Anyone who can open the file can read it. Take care where you put exported copies.
:::

## What's in a backup

| In it | Not in it |
| --- | --- |
| Projects, threads and messages | Your project folders |
| Images you attached | Sign-ins, API keys and tokens |
| Usage history, and which model each thread uses | Your CLIs and their own files |
| Reviews, and copies of files that agents changed, kept for reviewing and reverting | |

## Automatic backups

They're on by default, once a day. You can change how often, or turn them off.

Taverly keeps the last seven daily backups, four weekly ones, and three from before updates. You can change each number. Backups you make or import stay until you delete them, and Taverly never removes the last good one.

Images that haven't changed are stored once, however many backups hold them.

## Keep a second copy

Backups on the same disk don't help if that disk fails. Choose a **Second location**, such as an external drive, and Taverly copies each new backup there too. If the drive isn't connected, the backup on your computer is still made, and the copy follows when the drive is back.

Taverly warns you when a folder looks synced, shared, external, or on the same disk. A synced folder such as OneDrive uploads what you put in it. Taverly itself never uploads a backup.

## Export and import

**Export** saves a backup as one `.taverlybackup` file. **Import** adds one to the list, after checking it. Use them to move to another computer.

## Restore a backup

1. Open **Settings → Backups** and select **Restore** beside a backup.
2. Check what it holds, then select **Restore and restart Taverly**.

Taverly checks the whole backup first, and backs up what you have now. Then it restarts itself with the restored conversations. If anything goes wrong, even a crash or a power cut, your earlier data is put back.

To undo a restore, restore the backup marked **Before a restore**.

What to expect:

- **Your project files don't change.** Restoring brings back the conversation, not the code. Use Git to go back in a project.
- **Nothing resumes by itself.** Turns and subagents that were running when the backup was made are shown as stopped.
- **Agents may start fresh.** In a thread that changed after the backup, the agent starts a new session. You can read the earlier messages, but the agent won't remember them.
- **Sign-ins and permissions stay as they are now.** On another computer, connect your harnesses again. MCP servers that only the backup had come back turned off.
- **Agents have to finish first.** Taverly doesn't restore while one is working.

A backup from a newer version of Taverly can't be restored in an older one. Update Taverly first.

## Who can read them

Backups sit in your user folder, in `.taverly\backups`, and other people's standard Windows accounts can't open them. Files you export have whatever protection their folder has. Taverly's tools give agents no way to list, read or restore them.

An agent still runs as you. With full access, or with a command you approve, it can open any file you can, including backups. See [Permissions](/docs/permissions/).
