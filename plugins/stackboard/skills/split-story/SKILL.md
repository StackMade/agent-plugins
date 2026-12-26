---
name: split-story
description: Split a StackBoard story or large task into subtasks under its card, carry them one by one, and report the story's progress from them. Use when the user asks to break down, split or plan a StackBoard task or story (keys like WEB-12) into steps or subtasks, or asks how far a task with subtasks has got.
---

# Split a story into subtasks

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__create_task`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English; write the subtasks in the
language of the story.

A subtask sits under its parent's card on the same board, one level deep: the board shows subtasks folded under their
card, the List view as a tree. Subtasks move between stacks freely (the workflow's moves do not apply) and take no
milestone, epic, repeat or idea of their own: they go with their parent.

## Read the story

- `get_task(task)`: notes, acceptance, the subtasks it already has (`subtasks`, each with `done`) and the idea it was
  born from (`bornFrom`). Add only what is missing; do not duplicate a subtask.
- A subtask cannot have subtasks. To split a subtask, split its parent instead.
- Too big for one card, with steps that are tasks in their own right? Make them tasks grouped in an epic instead
  (see the group-into-epics skill).

## Propose the split

- A handful of steps (about 3 to 8), each ending in something someone can check, in the order they would be done.
  Each title says the outcome ("Store the export in the bucket"), not the activity ("Work on storage").
- Show the list and ask before creating, unless the user gave the steps themselves.

## Create them

- In order: `create_task(board, title, parent: "WEB-12")`. The parent is a top-level task on `board`. More than two or
  three: one `batch_tasks(calls: [...], board)` with a `create_task` for each.
- `notes`, `assignee`, `points` or `due` only when the user gave them or the step needs its own context.
- There is no tool to move a subtask to another parent or make it a task of its own; tell the user to do it in the
  web app.

## Carry them and report progress

- Move a subtask as the work goes: `update_task(task, stack: "In progress")`, then `complete_task(task, note: "...")`
  when it is done. The parent stays where it is until it is moved itself (see the work-the-board skill).
- Progress: `get_task(task)` on the parent. Report "3 of 5 done" and name the open subtasks by key.
- Lists crowded by subtasks: `search_tasks(board, subtasks: false)` shows top-level tasks only.
- Time logged on subtasks is summed separately by `get_time(task)` on the parent.
