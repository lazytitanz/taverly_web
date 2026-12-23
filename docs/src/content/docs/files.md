---
title: Files and diffs
description: Browse the project, read and edit files, and see what changed.
---

The file list sits on the right of the workspace. Files open in tabs beside the conversation.

## Read and edit

- Select a file in the list to open it in a tab.
- Edit it in place. A tab with unsaved changes is marked, and Taverly asks before closing it.
- Files with changes are marked in the list.

## See what changed

Switch a file's tab to **Diff** to see what changed in it since the last commit. The same tab switches back to the file.

When subagents work in their own worktrees, open the changed files from the parent thread to review the combined change.

## Review what an agent changed

The changed files listed under a reply open the **Review** tab. It shows what changed during one turn, or during all of them. You can search and filter the files, comment on lines, and send your comments back with **Request changes**. Marking files as reviewed is only for your own overview.

### Discuss a comment

A comment you've sent stays beside the code, and the agent can answer it there. **Reply** adds to the discussion. Your replies go out together, with any new comments, when you select **Send replies** or **Request changes**.

- **You decide when it's done.** Select **Resolve** to put a comment away. Agents can't resolve comments, and nothing waits for you to do it.
- **It opens again if its lines change,** or if Taverly can't tell whether they did. A comment on a whole file stays resolved, and the list shows that the file changed.
- **Since your last request** in the menu at the top shows everything that changed after you sent your comments, whatever it was for. **Only its own turn** shows just the turn that answered.
- **Lines an agent links to** are ones it says it changed. Taverly checks that the turn did change them, not that they solve what you asked.

Select **open** at the bottom to see all comments. Not every agent answers comments one by one. If yours doesn't, its reply is in the conversation as usual.

## Revert changes

In Review, you can revert a single change, whole files or a turn. Taverly shows you the result first, and changes nothing until you confirm.

- **Files edited since are left alone.** Taverly reverts a file only while it's exactly as the turn left it. If you or another program edited it afterwards, Taverly can't be certain which lines came from the turn, so it doesn't touch the file and tells you why. You can still revert the turn's other files. If a later turn changed the file, choose **All turns**, or revert the later turn first.
- **You can undo it.** Select **Undo** after a revert, or **Undo last revert** in the menu.
- **The agent is told** with your next message, so it doesn't assume its change is still there.
- **Git isn't touched.** Your commits, branches, staged changes and stash stay as they are.

Taverly records what changed in the folder during a turn, not who changed it. If another agent was working there at the same time, its files are marked, and are left out unless you choose them.

Files over 256 KB can't be reverted. A reverted file gets a new modification date. A deleted file that's brought back, or a renamed one that's moved back, has its contents, but not its old dates, permissions or attributes.

If a revert is cut off, for example by a crash, Taverly puts the files back when it starts. If it can't, Review shows which files need your attention.

## Point an agent at a file

Use the **@** button above an open file to add it to your next message. If you've selected lines, they're included. See [Point at a file with @](/docs/threads/#point-at-a-file-with-).
