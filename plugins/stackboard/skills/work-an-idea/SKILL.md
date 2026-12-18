---
name: work-an-idea
description: Carry a StackBoard idea from New through Considering and Discussion to a decision - accept it into tasks or reject it with a reason - and trace tasks back to the idea they came from. Use when the user has an idea nobody agreed to do yet, asks to add, discuss, accept, reject or decide on an idea (keys like IDE-14), or asks where a task came from or what became of an idea.
---

# Work an idea

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__manage_ideas`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

An idea is a reason for work that nobody has agreed to do yet. It lives on a board (its Ideas view) and takes a key
from it like a task. States: new, considering, discussion, then a decision: accepted or rejected. A task on any board
can be born from one idea.

## Capture it

- Agreed work is a task (capture-task skill); a proposal is an idea. `manage_ideas(op: "list", board)` first: it may
  be there already.
- `manage_ideas(op: "add", board, title, notes)`. Notes: the problem and why it matters, not a task list.
- A board that kept ideas as tasks: `manage_ideas(op: "from_task", task)` turns a top-level task without subtasks into
  an idea with its key, notes, comments and log; its relates links become tasks born from it. `state` places it,
  with `reason` for `state: "rejected"`. Only on the user's word: the task leaves the board.

## Move it along

- `manage_ideas(op: "get", idea)`: notes, discussion, decisions, history and the tasks born from it.
- `manage_ideas(op: "state", idea, state: "discussion")`. `state` takes only new, considering or discussion.
- Arguments for and against go into its discussion: `manage_ideas(op: "comment", idea, text)`.
- `manage_ideas(op: "edit", idea, title, notes)` replaces the notes: read them with `get` first and keep what people
  wrote.

## Decide

The decision is the user's, never yours: propose one, then wait for their word.

- Accept: `manage_ideas(op: "accept", idea, text, new_tasks: ["..."], new_tasks_board)`. `text`: what was decided and
  why. At least one task: `new_tasks` (titles agreed with the user, created in the first stack of `new_tasks_board`,
  else the idea's board) and/or `tasks` (keys of existing top-level tasks born from no idea yet).
- Reject: `manage_ideas(op: "reject", idea, text)`. `text` becomes the idea's reason; a rejection makes no tasks.
- A decision is never edited. A change of mind is a new decision ("we do it after all, but smaller"); the last one
  stands.
- Then give the new tasks notes, type and labels with `update_task` (capture-task skill).

## Trace it

- `get_task(task)` gives `bornFrom`; a subtask shows its parent's.
- Born from an idea later: `update_task(task, born_from: "IDE-14")`, with `born_from_board` when the key is ambiguous;
  `born_from: null` clears it. New: `create_task(board, title, born_from: "IDE-14")`. Not for subtasks.
- The tasks born from one idea: `search_tasks(idea: "IDE-14", status: "all")`, with `idea_board` when the key is
  ambiguous; `idea: "none"` (with `board`) finds the work no idea asked for. Subtasks count through their parent.
- What became of ideas: `manage_ideas(op: "list")` (every board, or pass `board`) gives each idea's tasks, done/total
  and the versions they shipped in. Each idea has a `url` in the Ideas view (`?board=<code>&view=ideas&idea=IDE-14`).
- Ideas are deleted only in the web app.
