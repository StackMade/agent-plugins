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
- `get_task(tasks: ["WEB-3", "WEB-8"])` for the tasks whose notes you need to judge them, up to 25 in one call.
- Subtasks crowd the list? `search_tasks(board, subtasks: false)` gives top-level tasks only.

## Find

- **Duplicates**: tasks about the same thing. Use `search_tasks(query, board)` with each suspicious title; a high
  similarity is a lead, not proof. Read both before you call it a duplicate.
- **Missing type or labels**: tasks with the default type where another type clearly fits, or without labels on a
  board that uses labels. One label's tasks: `search_tasks(board, label: "...")`.
- **Outside every epic**, on a board that uses epics: `search_tasks(board, epic: "none")`; propose the epic each
  fits, by its key (`SBD-E3`).
- **Ideas filed as tasks**: proposals nobody agreed to do (often of type idea). On a board that keeps ideas they
  belong there: propose turning them into ideas.
- **Wanted by many**: `search_tasks(board, sort: "likes")` (without a query) lists the most liked first; `likes` is how
  many people like a task, one like each. On a public board of submissions that is what users find worth doing. A lead
  for the priority, not the priority itself: few likes on a new task say nothing yet.
- **Stale**: due date passed (`search_tasks(board, due_before: "YYYY-MM-DD")` with today), or no change for a long
  time (`board_history(board, task)`; for older lines pass the `n` of the last one as `before`, and `limit` for
  more at once).

## Propose

Show one numbered list. One line per change: task key, what changes, why. For example:

- `WEB-14` duplicates `WEB-9`: link as duplicate, archive WEB-14.
- `WEB-20` type task to bug: the notes describe a failure.
- `WEB-31` priority to medium: 14 likes, the most on the board.

Ask which to apply. Change nothing before the user says yes; apply only the items they accepted.

## Apply

- Many changes agreed: send them in one `batch_tasks(calls: [...], board)`, and report what its answer names in `failed`.
- Type, labels, priority, due, epic: `update_task(task, type, add_labels, remove_labels, priority, due, epic)`. `labels` replaces
  the whole list; prefer adding and removing. Add `board` only when a key alone is ambiguous.
- Duplicate: `link_tasks(task, kind: "duplicates", other)`, then `update_task(task, archived: true)` on the copy.
- A wrong link: `unlink_tasks(task, other)`, with `other_board` when the other key is ambiguous.
- Stale and no longer wanted: `update_task(task, archived: true)`. Archived tasks can be restored.
- Idea filed as a task: `manage_ideas(op: "from_task", task)`; it keeps its key, notes and comments (see the
  work-an-idea skill).
- Labels on a board that follows its project's labels (`get_board` shows `fromProject`) are the project's: renaming or
  removing one changes every board of the project, so leave that to the user.
- Never `delete_task` during triage. Deleting is for an archived task the user asked to delete by name:
  `delete_task(task)` without `confirm` shows what would go and deletes nothing; tell the user, and only after their
  yes call `delete_task(task, confirm: true)`. It cannot be undone.
- Never like a task to move it up: `update_task(task, like: true)` is the user's own vote, only when they say so.
- Report what changed, with keys.
