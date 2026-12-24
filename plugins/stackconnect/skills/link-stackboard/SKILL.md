---
name: link-stackboard
description: Join StackConnect records with StackBoard - link a company, person, deal or investment to a board, epic, milestone, project or task, make a task or an epic from a record, and keep a follow-up, an investment task or a payment stage the same on both sides. Use when the user asks to put CRM work on a StackBoard board, link a customer or a deal to a board or task, see the progress of delivery on a record, or why a synchronised item is paused or blocked.
---

# Link with StackBoard

Uses the tools of the `stackconnect` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackconnect_stackconnect__stackboard_links`); the names below are the tool names on the server.
Answer the user in the language they write in. With several workspaces (`whoami` lists them) pass `workspace` to every
call.

## Everybody on the board sees it

Link, create or send only when the user asked for it, for that record and that board. Never as a helpful extra after
logging a call or adding a follow-up; there you may offer it.

- A linked company, deal or investment appears on the board or task as a card: the company's name, the deal's title and
  stage, the investment's name and status.
- A task made or sent carries its title, day and person; an investment task also its description and its comments that are
  not internal.
- So read the title and description first. If they hold an amount, contact details or a remark about the customer, say
  so and agree on another wording before anything is sent. Name the board in your question.

## Find the board

- `stackboard_boards` lists the boards an admin allowed for this workspace. `stackboard_boards(board, find: "...")` shows
  what is on one: its project, epics, milestones and tasks.
- StackBoard not connected, or a board missing: an admin does that in Settings. A public board takes nothing. Tell the
  user; do not copy the data there with StackBoard's own tools instead.

## Link

A link shows progress on the record and copies no fields.

- `stackboard_links(op: "show", record: "SC-12")`: links with their progress, and which follow-ups or investment tasks are
  on a board. `record` is a deal or investment key, or a company or person by name; add `record_type` when a name is
  both.
- `stackboard_links(op: "link", record, board)` links the whole board; with `kind: "epic"` and `item: "WEB-E3"` one thing on
  it. `kind` is board, project, epic, milestone or task; `item` is a key, or an id from the board's list.
- `stackboard_links(op: "unlink", id)`, with the link's `id` from show. Nothing is deleted on the board.

## Make a task or an epic

- `stackboard_links(op: "create_task", record, board, title, due, owner)`: a new task about the record, linked, and from
  then on independent. Look for an existing one first (`find`) and link that instead. Nobody is assigned unless `owner`
  names a person.
- `stackboard_links(op: "create_epic", record: "INW-7", board)`: an epic with the investment's name, only for an
  investment.

## Keep one item the same on both sides

For something that is one piece of work in both apps. Title, day, person and done then follow each other; when both sides
changed, StackConnect wins.

- A follow-up: `stackboard_sync(op: "send", followup, board)`, with the id from `followups(op: "list", record)`.
- An investment task: `stackboard_sync(op: "send", investment_task: "INW-7/3", board)`.
- With `task: "WEB-12"` an existing task is adopted instead of a new one; it takes over the title, day and person from
  StackConnect, so say that to the user first.
- A payment stage (`contract_stage`) becomes a milestone, name and day only. A person sends it, in the app; you can read
  its status.
- `stackboard_sync(op: "status", followup)`: paused waits for its reason to go (board not allowed, disconnected, public,
  archived); blocked means one side did not take a change, and the reason says which. `op: "now"` compares both at once.
- `stackboard_sync(op: "stop", followup)` ends it; both items stay as they are.
- The last stack does not approve investment work: the task then waits for review in StackConnect, and a person approves it
  there. Do not move a card to get around that.

## Report

What was linked or sent, to which board, with the task's or epic's key and `url`.
