---
name: share-project-setup
description: Make the boards of a StackBoard project share one setup - workflow and stacks, task types or labels - so a change on one board reaches them all, put boards into a project, or stop the sharing. Use when the user wants the boards of a project to use the same stacks, workflow, task types or labels, asks to share or stop sharing a project's setup, or to add a board to a project.
---

# Share a project's setup

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__update_project`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

A project groups boards and grants no access. It can share three parts of a board's setup: `workflow` (mode, stacks,
WIP limits, moves), `types` and `labels`. A board that follows a part takes the project's values and keeps in step:
a change on any following board becomes the project's and reaches every follower.

## Look first

- `list_projects`: each project with its boards and `shares`, the parts it shares.
- `get_board(board)`: its `project`, and `fromProject` naming the parts it follows.

## Put boards in

- `update_board(board, project: "...")` needs the board's owner, and the project's owner or a member of its team.
  `project: null` takes it out. A new board straight in: `create_board(name, project)`; `from` sets it up like another
  board, and `with_tasks` also copies that board's open tasks.
- A new project: `create_project(name)`; it comes with a first board, Backlog, unless `backlog: false`.

## Share a part

- Start from the board whose setup is right: `update_project(project, share: {section: "labels", from: "WEB"})`.
  That board follows at once.
- Every other board opts in: `update_board(board, follow_project: {labels: true})`. One part per call is clearest.
- Say what following does before you do it:
  - workflow: the board's stacks become the project's; tasks in a stack that is gone land in the first stack, done
    ones in the last.
  - types: a task of a type that is gone takes the type of the same name, else task.
  - labels: no task loses a label. Same names merge (any case); a label in use that the project lacks becomes the
    project's; unused labels of the board are dropped.
- Stop: `update_board(board, follow_project: {labels: false})` keeps the board's current values as its own;
  `update_project(project, stop_sharing: "labels")` does that for every board.

## Who may change what

- Following and unfollowing is a board member's setting. Sharing, stopping it and changing a shared part need member
  rights in the project (its owner or a member of its team).
- On a following board, anyone who may change tasks can add a label (`labels` or `add_labels` on a task); it reaches
  every follower. Renaming, merging or removing a shared label needs project rights.
- On a following board, `set_workflow`, `manage_stacks` and `manage_types` change every follower: say so first.
- `update_project(project, team: "...")` moves a project into a team; it never changes who can open its boards.
