---
name: group-into-epics
description: Group a StackBoard board's tasks into epics - scope that belongs together, such as "MVP" or "Billing" - put tasks in them, report each epic's progress, and close an epic when it is done or dropped. Use when the user asks to group, organise or plan work into epics or themes, to add tasks to an epic, or how far an epic has got.
---

# Group work into epics

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__manage_epics`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

An epic is scope on one board: tasks that belong together, whenever they ship. A milestone says when, an epic says
what; a task may be in one of each. An epic is not a task. A task is in at most one epic; a subtask is in its
parent's and takes none of its own.

Each epic has a key, the board's prefix and `E` and a number of its own (`SBD-E3`), never given twice: refer to an
epic by it. Where a tool takes `epic`, give its key, name or id; a key (in any case) wins over a name.

## Look first

- `manage_epics(board, op: "list")`: every epic with done/total of its tasks and the tasks themselves, open epics
  first. `get_board(board)` lists them too, and `get_task(task)` gives a task's `epic` and `epicKey`.
- Tasks in no epic yet: `search_tasks(board, epic: "none")`. One epic's tasks: `search_tasks(board, epic: "SBD-E3")`.
  The `epic` filter needs `board`. A `query` of an epic key (`"SBD-E3"`) ranks that epic's tasks first.

## Propose the grouping

- A few epics that each name an outcome ("Billing", "Public boards"), not a stage ("Backend") or a date ("Q1": that
  is a milestone). Reuse an existing epic before adding one.
- Show which tasks go where, by key (epics by theirs once they exist), and ask before changing anything, unless the
  user gave the grouping.

## Apply it

- `manage_epics(board, op: "add", name: "Billing", description: "...", color: "#2f6fed")`. `description` and `color`
  only when they help; `color` is `#rrggbb`, `""` takes it away. The answer gives the new epic's `key`.
- Put a task in: `update_task(task, epic: "SBD-E3")`; `epic: null` takes it out. A new task straight in:
  `create_task(board, title, epic: "SBD-E3")`. Not for subtasks: name their parent.
- Rename or describe: `manage_epics(board, op: "edit", epic: "SBD-E3", name: "Payments")`; the key stays.

## Report and close

- Progress: `manage_epics(board, op: "list")`, as "SBD-E3 Billing: 4 of 7 done", naming the open tasks by key.
- The Epics view has its own address: `/app/?board=<code>&view=epics`.
- Done or dropped: `manage_epics(board, op: "close", epic)`; it stays with its tasks, and `op: "reopen"` brings it
  back. `op: "remove"` deletes the epic only (its tasks stay, in no epic): only on the user's word.
