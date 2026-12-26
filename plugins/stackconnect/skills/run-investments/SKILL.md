---
name: run-investments
description: Follow and update investments in StackConnect, the installation projects run after a sale - photovoltaics, energy storage, electrical work - with their cards, tasks with review, registers, payments, site visits, time worked, profit and history. Use when the user names an investment or its task (keys like INW-7 or INW-7/3), asks where the investments stand, which deadlines, reviews, visits or payments are coming, how much time went into one, what is left of its contract or who changed what, or wants an investment (from a template too), a task, a visit or a register entry added or changed.
---

# Run investments

Uses the tools of the `stackconnect` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackconnect_stackconnect__get_investment`); the names below are the tool names on the server.
Answer the user in the language they write in.

With several workspaces (`whoami` lists them with the user's role) pass `workspace` to every call.

## What is not yours to do

- **People decide.** Approving, returning and reopening work, carrying out and handing in a visit, and entering payments,
  costs and time, happens in the app, by a person. When something waits for that, say what and where; do not look for
  another way, StackBoard included.
- **The module may be off.** Investments are turned on per workspace. If a tool answers that they are turned off, tell the
  user an admin does that in Settings, and stop; do not keep the data in deals or notes instead.
- **A guest sees a part.** A guest gets only the investments, tasks and visits given to them, and no money. For them say
  "of those you can see", never "all", and do not take something missing as proof that it does not exist.
- Any other refusal names its reason: pass it on, do not work around it.

## Look

- Where everything stands: `investments_dashboard` gives open investments, summed capacities, nearest deadlines, work
  waiting for review and coming visits.
- A selection: `list_investments(text, type, status, operator, min_kw, max_kw)`; `archived: true` adds those put away.
  By default `type` is pv, bess (storage), pv_bess or electrical, and `status` is planned, active, agreements, paused or
  done. A workspace may have its own types, stages and fields, and another word for an investment (a project, a job): take
  the names from what the tools answer, and use the user's word. A wrong name is refused with the list of the right ones.
- One: `get_investment(investment: "INW-7")`: its card, open tasks, and in `can` what the user may do there. Investments
  and tasks are found by key, id or exact name, never by a part of it.
- Payments: `investment_payments(investment)` shows each stage with what is paid and due. It works for admins only; do not
  repeat the amounts where others read them (a task, a comment, a board).
- Profit: `investment_profit(investment)` gives the contract less labour and outside costs, with those costs one by one;
  without `investment` every one that is not archived. Admins only; do not repeat these amounts where others read them
  either. When the answer lists hours without a rate, say that they are not counted, so the result looks better than it is.
- Time worked: `investment_time(investment, task, from, to)`, each of them optional, gives the total, sums per person, task
  and investment, and the 50 newest entries.
- Who changed what: `investment_history(investment)`, newest first, 50 at a time; for older ones pass the answer's `next` as
  `before`.
- Visits: `investment_visits(investment)` lists them; `investment_visits(id)` gives one with its checklist and
  observations.

## Add or change an investment

- Look first: `list_investments(text)`. Then
  `save_investment(name, type, location, operator, deadline, company, deal, lead)`; the company and the deal must exist
  already. `lead` is the member who leads it and reviews its work.
- Change: `save_investment(investment: "INW-7", status: "active")`. Only the fields given change; `description` is
  replaced whole. `archived: true` puts it away, only when the user asks.
- From a template: `investment_templates()` lists them with what each brings; payment stages come without amounts. Then
  `save_investment(name, template, start)`: its days are counted from `start`, today when left out, so ask when the work
  begins. The type and the deadline come from the template unless you give them. Only a new investment starts from one;
  admins make templates in the app.
- The workspace's own fields go into `fields`, by name: `save_investment(investment, fields: {"Roof area": 120.5})`; null
  clears one. Register entries take `fields` the same way.
- Capacities are whole numbers: `pv_dc_kwp` (panels, kWp), `pv_ac_kw` (inverters, kW), `pcs_kw` (storage inverter, kW),
  `capacity_kwh` (storage, kWh). Take them from the user or a document. Do not calculate one from another; 0.5 MW is 500.

## Tasks

A task goes assigned, doing, submitted, then approved, or returned with remarks and round again.

- `investment_tasks(op: "list", investment, open: true)`, with `mine: true` for the user's own and `archived: true` for
  those put away; `investment_tasks(op: "get", task: "INW-7/3")` adds the hand-ins, remarks and comments.
- `investment_tasks(op: "create", investment, title, description, due, assignee)`. The assignee is told at once, so name
  one only when the user did.
- `investment_tasks(op: "update", task, due)`. A new assignee sends work under way back to assigned.
- Start and submit only the user's own task, and only when they say so: `investment_tasks(op: "start", task)`, then
  `investment_tasks(op: "submit", task, text: "...")`, where `text` is the result in their words. Submitting tells the
  reviewer the work is done: never do it because a task looks finished. Files are added in the app, before submitting.
- `investment_tasks(op: "comment", task, text, internal: true)`. Without `internal` the guest who does the task reads the
  comment. Use it for anything about money, the customer or the team, and when in doubt.

## Visits

A visit goes planned, started, submitted, then approved, or returned. You plan it; the rest is done by people in the app.

- Look first: `investment_visits(investment)`. Then
  `save_investment_visit(investment, purpose, day, time, assignee, address, items)`; `time` is HH:MM, or null for no set
  time.
- The assignee is told at once, and again when the day or time moves: name one only when the user did. A guest who is
  assigned gets to see the investment.
- Change: `save_investment_visit(id, day, time)`, with the `id` from the list and without `investment`. Only the fields given
  change. A new assignee sends a started visit back to planned.
- `items` is the whole checklist in its order, not an addition. A line whose text stays the same keeps its answer; a line
  left out or reworded loses it. So read the visit first, send every line back with your change in it, and ask before
  dropping a line that has an answer. After the hand-in the checklist cannot change, after approval nothing can.

## Registers

- `investment_registers(op: "list", investment, kind)`; `kind` is requirement, document, agreement, note or variant.
- New: `investment_registers(op: "save", investment, kind, name, category, due, version, url, description, remarks)`.
  Change: `investment_registers(op: "save", id, remarks)`, with the `id` from the list.
- `mark` is valid, designed or to_verify. What you read from a document or were told second-hand is
  `mark: "to_verify"`; valid only when the user confirms it.
- A variant also takes `price` (PLN), `devices`, `configuration` and the four capacities. Compare variants from the list
  side by side; the choice is the user's.
- Guests may read the other registers, but not notes: what the customer or a subcontractor should not see goes into a note.

## Report

The key and name, what changed, and what now waits for a person: a review, a decision, a payment. To show the work on a
StackBoard board, see the link-stackboard skill.
