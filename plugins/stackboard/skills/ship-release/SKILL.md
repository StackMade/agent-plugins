---
name: ship-release
description: Track a release on StackBoard as a milestone named after its version tag - create it, put tasks under it, release it on the day it is live, move its tasks to Done, and produce release notes. Use when the user prepares, cuts, ships or announces a release or version (v1.4.0), or asks what shipped in which version.
---

# Ship a release

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__manage_milestones`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

A release is a milestone named after its tag, for example `v0.19.0`. A released milestone is a release. A milestone
says when; an epic says what (see the group-into-epics skill), and a task may be in one of each.

## Open a version

- `manage_milestones(board, op: "list")` first: the version may exist already. It gives the open versions with their tasks
  and a line for each released one.
- `manage_milestones(board, op: "add", name: "v0.19.0", date: "YYYY-MM-DD", description: "...")`. `date` is the
  target date; leave it out if the user gave none.

## Put tasks under it

- `update_task(task, milestone: "v0.19.0")` for each task that ships in it; many at once with `batch_tasks(calls: [...], board)`. A task is in at most one milestone;
  subtasks follow their parent and take none.
- `milestone: null` takes a task out.

## Release it

Only on the day the version is live, not when it is tagged or merged.

- `manage_milestones(board, op: "release", milestone: "v0.19.0", date: "YYYY-MM-DD")`. `date` is the day it went
  live; leave it out for today.
- Then move each of its open tasks to Done: `complete_task(task)`. Tasks that did not make it: ask the user whether to
  move them to the next version (`update_task(task, milestone: "...")`) before you release.

## Release notes

- `manage_milestones(board, op: "list", milestone: "v0.19.0")` names the tasks of that version. Write notes from that list,
  grouped by type, one line per task with its key.
- The board's Releases view has its own address to hand out: `/app/?board=<code>&view=releases`.
- Which ideas a version delivered: `manage_ideas(op: "list", board)` names the versions each idea's tasks shipped in.
