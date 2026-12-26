---
name: work-the-board
description: Pick up and carry a task on a StackBoard board through its stages - find the next task, move it to In progress, record what was done, then move it to Review or complete it. Use when the user asks what to work on next, what depends on what or in what order to do tasks, says to start, continue or finish a StackBoard task (keys like WEB-12), or asks to update a task's status.
---

# Work the board

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__get_task`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English; stack, type and label
names stay exactly as the board spells them.

## Find the next task

- If the user named a task (`WEB-12`), read it with `get_task(task)`. Add `board` to any call only when a key alone is
  ambiguous.
- Otherwise look on the board the user means: `get_board(board, include_tasks: true)` lists the stacks in order
  (first stage first, the last stack means done), the moves the workflow allows, and the open tasks, top first.
- To find a task by what it is about, use `search_tasks(query, board)`; filter with `assignee: "me"`,
  `priority_at_least` or `status` when the user asks for that. What people want most: `search_tasks(board, sort: "likes")`,
  without a query.
- Tasks that wait for each other: `get_dependencies(board)` before you pick. The first of its `waves` can start now.
- Prefer the top task of the first stack the user works from, unless the user picks another. Say which one you
  picked and why in one line.

## Plan the order

- "What depends on what", "in what order", "what can go side by side", "what blocks this": one `get_dependencies` call,
  not `get_task` on each. `get_dependencies(board)` for a board, with `epic: "MVP"` or `milestone: "v1.4.0"` for a part of
  it, or `get_dependencies(task)` for what one task waits for and what waits for it.
- `waves` is the order: the first can start now, each next one waits for the waves before it. Tasks of one wave do not
  wait for each other. `waitsFor` names what holds a task, `blocks` counts what it holds. `outside` marks a task
  from another board or outside the filter.
- `loop` names tasks that block each other in a circle. Say so and ask which link is wrong; never remove one by guess.
- `unlinked` tasks have no order on the board. When notes say one waits for another, propose the missing links and add
  them after a yes: `link_tasks(task, kind: "blocks", other)`, where `task` is the one that comes first.

## Start it

- Read it in full with `get_task(task)` before you begin: notes, subtasks, links, links to other apps
  (`externalLinks`: the customer or deal it is for), recent history, and the idea it
  was born from (`bornFrom`), which says why the work exists, and the `epic` it belongs to (`epicKey`, such as
  `SBD-E3`).
- Several tasks to read: `get_task(tasks: ["WEB-12", "WEB-14"])`, up to 25 keys in one call, each without its history.
- A task too big for one sitting: split it into subtasks first (see the split-story skill).
- Move it to the in-progress stack: `update_task(task, stack: "In progress")`. Use the stack name the board has
  (`get_board` lists them). A move the workflow does not allow fails and names the allowed ones; follow those.
  A move lands on top of the stack; `position` (`"bottom"` or an index from the top) only when the user asks for a
  place.

## Record what was done

- Add to the notes without rewriting them: `update_task(task, append_notes: "...")`. No revision needed.
- To rewrite the notes, read them first with `get_task(task)` and pass the `notesRev` it returns:
  `update_task(task, notes: "...", notes_rev: "...")`. People edit notes too; without `notes_rev` their text can be
  lost. If the update is refused, read the task again and merge.
- For a short status a person should see, comment instead: `comment_task(task, text: "...")`. When it goes with a change,
  one call does both: `update_task(task, stack: "Review", comment: "...")`.
- On a public board (`get_board` shows `publicUrl`) anyone with the link reads comments: write internal detail with
  `private: true`, or `comment_private: true` in `update_task` (see the publish-board skill).
- Write facts: what changed, where, what was verified, what is left. No running commentary.

## Finish it

- Work that waits for a person (review, a decision, a deploy they run): `update_task(task, stack: "Review", comment: "...")`,
  where the comment says what they need to look at.
- A task you hand on and must follow (their comments, a move back to work, done): watch it,
  `update_task(task, stack: "Review", watch: true)`; its comments and changes by others then reach your notifications.
  `get_task` shows `watching`. Its assignee and creator watch it already; `watch: false` stops it, for them too.
- Work that is done and live: `complete_task(task, note: "...")` moves it to the last stack. A repeating task comes
  back as a fresh copy; the answer's `comesBack` names it.
- A task with subtasks: complete each subtask as it is done; the parent moves only when you move it.
- Do not archive or delete tasks as part of this. Time spent is logged only when the user states it
  (see the log-time skill).
- "I like this one", "+1" from the user: `update_task(task, like: true)`; `like: false` takes it back. `get_task` shows
  `likes` (how many) and `liked` (whether they do). Never of your own accord.

## Change many tasks

- More than two or three tasks to create, change, complete, comment on or link: one `batch_tasks(calls: [...], board)`
  instead of a call for each. A call is `{"tool": "update_task", "args": {"task": "WEB-12", "stack": "To do"}}`, with
  the arguments that tool takes; `board` is for the calls that name none. Up to 100, run in order.
- One that fails does not stop or undo the others. Read `failed` in the answer: it gives the number of the call and the
  reason. Send only those again.
- The same rules hold as for single calls: change many tasks only when the user asked for it or agreed to the list.
- It deletes and unlinks nothing; those stay calls of their own.

## Hand out links

- A task's address is `/app/?board=<code>&task=WEB-12`: `get_task` gives it as `url`, `search_tasks` gives one pattern for all
  its rows, and each row has the board's code. Give it when you name a task the user may
  want to open.
- Each view of a board has its own address: add `&view=list`, `calendar`, `timeline`, `releases`, `epics`, `ideas`,
  `log`, `archive` or `settings` (`sprints` under scrum, `time` where time tracking is on); no `view` is the board. A task
  opens over the list, calendar and timeline too: `/app/?board=<code>&view=list&task=WEB-12`. The user's own tasks
  across boards: `/app/?view=mine`.
- StackBoard's macOS app shows the same `/app/` pages, and links followed inside it stay in its window.
