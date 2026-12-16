---
name: work-the-board
description: Pick up and carry a task on a StackBoard board through its stages - find the next task, move it to In progress, record what was done, then move it to Review or complete it. Use when the user asks what to work on next, says to start, continue or finish a StackBoard task (keys like WEB-12), or asks to update a task's status.
---

# Work the board

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__get_task`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English; stack, type and label
names stay exactly as the board spells them.

## Find the next task

- If the user named a task (`WEB-12`), read it with `get_task(task)`.
- Otherwise look on the board the user means: `get_board(board, include_tasks: true)` lists the stacks in order
  (first stage first, the last stack means done), the moves the workflow allows, and the open tasks, top first.
- To find a task by what it is about, use `search_tasks(query, board)`; filter with `assignee: "me"`,
  `priority_at_least` or `status` when the user asks for that.
- Prefer the top task of the first stack the user works from, unless the user picks another. Say which one you
  picked and why in one line.

## Start it

- Read it in full with `get_task(task)` before you begin: notes, subtasks, links, recent history.
- Move it to the in-progress stack: `update_task(task, stack: "In progress")`. Use the stack name the board has
  (`get_board` lists them). A move the workflow does not allow fails and names the allowed ones; follow those.

## Record what was done

- Add to the notes without rewriting them: `update_task(task, append_notes: "...")`. No revision needed.
- To rewrite the notes, read them first with `get_task(task)` and pass the `notesRev` it returns:
  `update_task(task, notes: "...", notes_rev: "...")`. People edit notes too; without `notes_rev` their text can be
  lost. If the update is refused, read the task again and merge.
- For a short status a person should see, comment instead: `comment_task(task, text: "...")`.
- Write facts: what changed, where, what was verified, what is left. No running commentary.

## Finish it

- Work that waits for a person (review, a decision, a deploy they run): `update_task(task, stack: "Review")`, and
  say in a comment what they need to look at.
- Work that is done and live: `complete_task(task, note: "...")` moves it to the last stack. A repeating task comes
  back as a fresh copy; the answer's `comesBack` names it.
- Do not archive or delete tasks as part of this. Time spent is logged only when the user states it
  (see the log-time skill).
