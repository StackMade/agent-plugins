---
name: review-pipeline
description: Review a StackConnect sales pipeline, usually once a week - forecast, win rate and conversion, deals overdue, stuck or without a next step, and what the team logged - then propose changes and apply them only after the user agrees. Use when the user asks for a pipeline or sales review, a forecast, what needs attention in the CRM, stale deals, or a weekly summary.
---

# Review the pipeline

Uses the tools of the `stackconnect` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackconnect_stackconnect__pipeline_report`); the names below are the tool names on the server.
Answer the user in the language they write in.

With several workspaces (`whoami` lists them) pass `workspace` to every call. Review one pipeline at a time.

## Read

1. `pipeline_report(pipeline)`: deals, value and weighted value per stage, conversion, mean days in a stage, win rate and
   the forecast per month and owner. It counts one currency; repeat with `currency` for each of its `otherCurrencies`,
   and never add currencies together.
2. `list_deals(pipeline, query: "status:open sort:-value")`: the open deals, largest first. Add `"owner:@me"` to the query for the user's own only.
3. `followups(op: "list")`: every open follow-up, with the record it belongs to; `mine: true` for the user's own.
4. `activity_report(weeks: 2)`: notes, calls, meetings, wins and finished follow-ups per person and week (weeks start on
   Monday, UTC), so this week stands beside the last one.

## Find

- **Overdue close**: `list_deals(pipeline, query: "status:open close<0d")`.
- **No close date**: open deals with an empty `expectedClose`; the forecast counts them under "no date".
- **No next step**: open deals that no open follow-up names. A follow-up may sit on the deal's company or person instead,
  so check with `get_deal(deal)` and the company before you say there is none.
- **Overdue follow-ups**: `due` before today.
- **Stuck**: `get_deal(deal)` shows `stageSince`; compare it with the stage's mean days in the report. Read the largest
  and the overdue deals this way first; with many open deals say how many you read.
- **No value or owner**: such a deal is missing from the forecast's sums or from anybody's list.

Few deals make a rate meaningless: next to a conversion or a win rate give the number of deals behind it.

## Report

Keep it short:

1. The numbers: open value, weighted value, this and next month's forecast, win rate. The tools give today's state, not
   last week's: claim a change only if the user gives you the earlier numbers.
2. What needs attention, most valuable first: deal key and title, what is wrong, since when.
3. A numbered list of proposed changes, one line each: a new close date to ask about, a follow-up to plan, a deal to
   close as lost.

`activity_report` shows what was logged, not how hard anybody worked; do not rank people by it.

## Apply

Change nothing before the user says yes, and only the items they accepted:

- `update_deal(deal, expected_close: "YYYY-MM-DD")`, with a date the user gave.
- `followups(op: "add", record, title, due)`; `owner` for somebody else's deal.
- `move_deal(deal, stage: "lost", reason: "...")`, with the user's reason.

For anything more on a single deal see the work-the-pipeline skill. Report what changed, with keys.
