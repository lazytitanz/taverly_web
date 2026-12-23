---
title: Git history
description: See how your branches, merges and worktrees fit together.
---

Select the branch name at the bottom of the sidebar to open the **Git** tab, then choose **History**. It draws every branch of the project as one graph, newest commits first.

Looking around never changes anything. Nothing in the graph switches a branch, a worktree or a conversation.

## Read the graph

- **Your branch** is the thick line. The ring marks the commit you have checked out.
- **Hollow dots** are merges.
- **Names** beside a commit are its branches, remote branches, tags, and worktrees that have it checked out.
- **An arrow up** marks a commit your remote branch doesn't have yet. **An arrow down** marks one it has and you don't.
- **The first row** is your uncommitted files, if you have any. Select it to go to **Changes**.

Arrows and remote branches show what your computer last heard from the remote, not what is there right now. Open the branch filter to see when that was, or select **Refresh** to ask again.

## Find a commit

- **Search** looks through messages and authors, or for a commit hash. It covers the whole history of the branches you're showing. Clear it to return to where you were.
- **The branch filter** shows all branches, only yours and its remote, or the ones you pick.
- **The crosshair button** at the end of the row takes you back to the commit you have checked out.

## Look at a commit

Select a commit to see its message, its files and what changed in them. Right-click it to copy its hash, open it on GitHub, GitLab or Bitbucket, or compare it. To compare any two commits, select one and <kbd>Ctrl</kbd>-click the other.

To comment on changes or revert them, use [Review](/docs/files/#review-what-an-agent-changed).

## Pull requests

A pull request's number appears beside its commit once Taverly has heard of it from GitHub. **A commit without one can still belong to a pull request.** Open the commit and select **Find pull request** to ask GitHub.

## Good to know

- Commits made while an agent works appear when its turn ends, if not sooner.
- The list holds up to 50,000 commits. Search and the branch filter reach older ones.
- In a shallow clone, the graph ends where your copy of the history does, and says so.
