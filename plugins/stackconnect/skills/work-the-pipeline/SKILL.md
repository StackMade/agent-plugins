---
name: work-the-pipeline
description: Work deals in a StackConnect CRM - find deals, add or change one, move it to another stage, won or lost, log a call, meeting or note, set its offer lines and plan the follow-up. Use when the user names a deal (keys like SC-12), says what happened with a customer, asks which deals to work on or what is due, or wants a deal added, updated, moved, won or lost.
---

# Work the pipeline

Uses the tools of the `stackconnect` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackconnect_stackconnect__get_deal`); the names below are the tool names on the server.
Answer the user in the language they write in. Stage, pipeline and tag names stay exactly as the workspace spells them.

A person in several workspaces must name one: `whoami` lists them with the user's role; pass it as `workspace` to every
call. With one workspace leave it out. A viewer can only read.

## Find deals

- A key: `get_deal(deal: "SC-12")` gives its fields, people, days in each stage, timeline and follow-ups.
- A name, company or e-mail: `search(query)`.
- A selection: `list_deals(query: "status:open owner:@me", pipeline)`. Filters, joined with spaces (all must match):
  - `"stage:proposal"`, `"status:open"` (or won, lost), `"owner:@me"` or a member's name, `"tag:key"`, `"company:acme"`;
  - `"value>10000"` in major units, whatever the currency;
  - `"close<30d"` closes within 30 days, overdue included; `"close<0d"` is overdue; `"close>=2027-01-31"` takes a date;
  - any other word must be in the title, key, company or tags;
  - `"sort:-value"` puts the largest first; `age`, `close`, `title` and `stage` sort too, a minus reverses.
- The answer holds at most 200 deals and `total` says how many match.
- What is due: `followups(op: "list", mine: true)`; without `mine`, everybody's.

## Add or change a deal

- Look first (`search(query)`, with the company's name): an open deal about the same thing is updated, not added again.
- `create_deal(title, company, people, value, currency, expected_close, source, tags)`. The company and the people must
  exist already (see the add-contact skill). It starts in the first stage of the first pipeline with the user as owner;
  `pipeline`, `stage` and `owner` change that. `currency` is PLN when left out: pass it for any other.
- `update_deal(deal, value, expected_close)` changes only the fields given: `title`, `currency`, `owner`, `company` and
  `source` too. `people` and `tags` replace the whole list: read the deal and send the old ones with the new.
- Value, close date and source come from the user. Leave out what they did not say; never estimate.
- Offer lines: `deal_items(op: "get", deal)`, then `deal_items(op: "set", deal, items)`. `set` replaces every line and
  makes the deal's value their sum, so send the lines that stay as well.

## Log what happened

- `log_activity(record: "SC-12", kind: "call", text, at, minutes, outcome, people)`. `kind` is note, call or meeting.
  `record` may be a company or a person instead of a deal; add `record_type` when a name is both.
- `at` is when it happened (ISO 8601 with an offset); without it the entry says now. `minutes` and `outcome` only when
  the user said them; `people` are contacts who took part, for calls and meetings.
- Write what the user told you: what was said, agreed, promised. No guesses about the customer.

## Move it

- `move_deal(deal, stage: "Proposal")`. `pipeline_report(pipeline)` lists the pipeline's stages in order when you do not
  know them.
- Won or lost: `move_deal(deal, stage: "lost", reason: "...")`. Ask for the reason if the user did not give one, and
  move to won or lost only when they said it is.
- News that suggests another stage is not yet a move: propose it, move after a yes.

## Plan the next step

- An open deal without an open follow-up gets forgotten. After logging or moving, look at the deal's follow-ups and, if
  none is open, propose one with a day.
- `followups(op: "add", record: "SC-12", title, due: "YYYY-MM-DD")`. It is the user's unless `owner` names a member.
- Done: `followups(op: "done", id)`; the `id` is in `followups(op: "list", record: "SC-12")`, which shows finished ones
  too.
- Another day, title or owner: `followups(op: "edit", id, due)`. Do not finish the old one to add another: reports count
  it as work done.
- On a StackBoard board too, or as an investment's task: only when the user asks. See the link-stackboard and
  run-investments skills.

## Report

One or two lines: the deal's key and title, what changed, the next step and its day.
