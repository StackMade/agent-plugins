---
name: publish-board
description: Make a StackBoard board readable by anyone with its public link, close it again, and keep comments private on a public board. Use when the user asks to make a board public, share it read-only with people who have no account, wants its public link, or asks to stop that.
---

# Publish a board

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__update_board`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

Anyone with a public board's address reads it signed out: its tasks (titles, notes, labels, dates), the names of their
assignees, how many people like each, and the comments not marked private. Nobody changes a task through it. Anyone
signed in to StackBoard can like one, on the board or not: good for a board of submissions. Search engines are told not
to index it. Of a private project only its name shows.

## Make it public

- Only on the user's explicit word, for the board they named. Never as a side effect of another request.
- `get_board(board)`: `yourRole` must be owner or admin. Tell the user what becomes readable (above) and ask them to
  check notes and assignees for anything that should stay inside.
- `update_board(board, public: true)`. Hand out the answer's `publicUrl` (`/public/?board=<code>`); add
  `&task=WEB-12` for one task. `url` stays the signed-in address.
- Close it: `update_board(board, public: false)`, at once.

## Comments on a public board

`get_board` shows `publicUrl` while a board is public. There:

- Internal talk goes in a private comment: `comment_task(task, text, private: true)`.
- `comment_task(task, op: "edit", comment, text, private: false)` makes one public; an edit without `private` keeps
  what it was.
- Links to pages of other apps are not shown to readers: a customer's name belongs there, not in a title.
- Titles, notes and labels are always public there. What must stay inside goes into a private comment, not the notes.
