---
name: capture-task
description: Write a StackBoard task from the conversation - the right board, a clear title, type, labels, notes, links to related tasks and to pages of other apps (a customer or deal in a CRM), and subtasks. Use when the user says to add, create, capture, note down or file a task, bug, idea or story on StackBoard, to split work into subtasks, or to link a task or board to a page elsewhere.
---

# Capture a task

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__create_task`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English; write the task in the language
the board's other tasks use, unless the user says otherwise.

## Pick the board

- Use the board the user names. If they do not, `list_boards` and pick the one that clearly fits; if two could fit,
  ask.
- A sign-in may be limited to boards the user chose: `list_boards` shows only those, and creating a board or changing
  projects, teams or saved workflows is refused. Say so; to allow more, the user connects the app again.
- Read the board with `get_board(board)` for its task types, labels, stacks, milestones and templates. Use existing
  labels; a new label is created on the board, so add one only when none fits.

## Check it is new

- `search_tasks(query, board)` with the subject in plain words. If a task already covers it, tell the user and offer to
  add to that task instead (`update_task(task, append_notes: "...")`).

## Task or idea

- Work nobody has agreed to do yet is an idea, not a task: see the work-an-idea skill.
- Work that comes from an idea: `create_task(board, title, born_from: "IDE-14")`, with `born_from_board` when the key
  is ambiguous. Not for subtasks: they come from their parent's idea.

## Write it

- `create_task(board, title, type, labels, notes)`:
  - `title`: what is to be done, short and specific, no key or prefix.
  - `type`: one of the board's types (task, bug, story, idea, or a custom one).
  - `notes`: Markdown. Context from the conversation that someone needs to do the work: why, what is known,
    acceptance. No transcript.
  - Add `priority`, `due`, `start`, `assignee`, `milestone`, `sprint`, `repeat` or `stack` only when the user gave
    them. `epic` too: the task joins that epic of the board (see the group-into-epics skill).
  - A template of the board fits? Start from it: `create_task(board, template: "...")`.
- Subtasks: `create_task(board, title, parent: "WEB-12")`. The parent is on the same board; one level only. To
  split a story into steps, see the split-story skill.
- Related work: `link_tasks(task, kind: "relates", other)`. `kind` is `relates`, `blocks` or `duplicates`; add
  `board` or `other_board` when a key alone is ambiguous.
- Several tasks to write: `batch_tasks(calls: [...], board)` with a `create_task` for each, and once their keys are back a
  second batch of `link_tasks` (see the work-the-board skill).
- Several tasks where one must come first: link them with `kind: "blocks"` (`task` comes before `other`), not only in the
  notes. `get_dependencies` reads links, not notes.

## Link pages of other apps

- The customer or deal in a CRM, a contract, a design: `manage_external_links(op: "add", task, url, label, detail)`.
  `url` is https; `label` says what it opens ("SC-12 Acme, new site"); `detail` is an optional second line. Take the
  address from the user or from a tool's answer, never a guess.
- Leave `task` out and give `board` for a link of the whole board: `manage_external_links(op: "add", board, url, label)`.
- Up to ten on a task and ten on a board. Look first with `op: "list"`, so the same page is not added twice; change one
  with `manage_external_links(op: "edit", task, link, label)`, where `link` is its id. `op: "remove"` only on the user's word.

## Report

Give the new task keys and titles in one or two lines, with each task's `url`. Do not repeat the notes.
