---
name: triage-backlog
description: Review a StackBoard board's backlog for duplicates, tasks missing a type or labels, and stale items, propose a list of changes, and apply them only after the user agrees. Use when the user asks to clean up, triage, groom or review a backlog or board.
---

# Triage a backlog

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__search_tasks`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

## Read

- `get_board(board, include_tasks: true)`: stacks, types, labels, members and every open task.
- Under scrum the backlog is outside the active sprint: `search_tasks(board, sprint: "none", limit: 200)`.
- `get_task(task)` for any task whose notes you need to judge it.

## Find

- **Duplicates**: tasks about the same thing. Use `search_tasks(query, board)` with each suspicious title; a high
  similarity is a lead, not proof. Read both before you call it a duplicate.
- **Missing type or labels**: tasks with the default type where another type clearly fits, or without labels on a
  board that uses labels.
- **Stale**: due date passed (`search_tasks(board, due_before: "YYYY-MM-DD")` with today), or no change for a long
  time (`board_history(board, task)`).

## Propose

Show one numbered list. One line per change: task key, what changes, why. For example:

- `WEB-14` duplicates `WEB-9`: link as duplicate, archive WEB-14.
- `WEB-20` type task to bug: the notes describe a failure.

Ask which to apply. Change nothing before the user says yes; apply only the items they accepted.

## Apply

- Type, labels, priority, due: `update_task(task, type, add_labels, remove_labels, priority, due)`.
- Duplicate: `link_tasks(task, kind: "duplicates", other)`, then `update_task(task, archived: true)` on the copy.
- Stale and no longer wanted: `update_task(task, archived: true)`. Archived tasks can be restored.
- Never `delete_task` during triage. Deleting is for a task the user asked to delete by name.
- Report what changed, with keys.
