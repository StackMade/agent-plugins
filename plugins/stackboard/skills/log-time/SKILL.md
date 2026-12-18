---
name: log-time
description: Write down on StackBoard the time the user says they spent on a task, and show time already logged. Use when the user says how long they worked on a task ("log 2h on WEB-12", "spędziłem 1,5 h nad...") or asks how much time a task took.
---

# Log time

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__log_time`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

## Rules

- Log only time the user states. Never estimate it, never round it up, never derive it from timestamps.
- Never log your own running time or the length of this session.
- The user said they worked but gave no amount? Ask for it. Do not log a guess.
- No task named? Ask which one, or find it with `search_tasks(query)` and confirm before logging.

## Log it

- `log_time(task, time, date, note)`:
  - `time`: as the user said it, for example `"1h 30m"`, `"90m"`, `"1.5h"`, `"1:30"`; at most 24 h per entry.
  - `date`: `YYYY-MM-DD` when the user names a day; leave it out for today. Not in the future.
  - `note`: what was done, in a few words, from what the user said.
  - `board`: only when the task's key alone is ambiguous.
- Several days or tasks: one entry each.
- The entry is written under the user's name. To correct or delete an entry, the user opens the task in the web app;
  there is no tool for that.

## Show it

- `get_time(task)` gives the sum, the sum of the subtasks and every entry.
