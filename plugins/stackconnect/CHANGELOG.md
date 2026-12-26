# Changelog — stackconnect plugin

Semver of this plugin, independent of StackConnect's own releases. Every change to the plugin bumps
`version` in `.claude-plugin/plugin.json` and adds an entry here; `scripts/check.ts` fails when the two differ.

## 0.4.0 — 2026-12-26

Written against StackConnect 2026.52.13 (33 MCP tools). The fixture is production's tool list of 2026.52.13.

- New skill send-feedback for the tool `feedback` (STA-172, STA-173): a problem with StackConnect or an idea for it goes to
  its public board. It looks for the same report first, and sends only a text the user has seen and agreed to, because
  the report is public at once and cannot be taken back.

## 0.3.0 — 2026-12-26

Written against StackConnect 2026.52.11 (32 MCP tools). The fixture is production's tool list of 2026.52.11.

- run-investments plans and changes visits (`save_investment_visit`); carrying out, handing in and approving them stay with
  people. `items` is the whole checklist, so the skill reads the visit before it sends one.
- run-investments starts an investment from a template: `investment_templates`, and `template` and `start` in
  `save_investment`.
- run-investments reads time worked (`investment_time`), profit (`investment_profit`, admins only, amounts not repeated
  where others read them) and history (`investment_history`). Entering time, costs and payments stays with people.
- run-investments: the listed types and stages are only the default ones, a workspace may have its own; its own `fields` in
  `save_investment` and `investment_registers`.

## 0.2.0 — 2026-12-24

Written against StackConnect 2026.52.1 (investments, StackBoard links and synchronisation; 27 MCP tools). The fixture is
production's tool list of 2026.52.1.

- New skill run-investments: `list_investments`, `get_investment`, `save_investment`, `investments_dashboard`,
  `investment_tasks`, `investment_registers`, `investment_payments`, `investment_visits`; approving, returning and reopening
  work and entering payments stay with people, a guest sees a part, the module may be off.
- New skill link-stackboard: `stackboard_boards`, `stackboard_links`, `stackboard_sync`; nothing goes to a board unless the
  user asked for it, because everybody there sees it.
- work-the-pipeline and review-pipeline: `sort:` works in `list_deals`, and a filter it does not know is refused.
- work-the-pipeline, add-contact: `followups edit` and custom `fields` no longer hedged, production has them.

## 0.1.0 — 2026-12-23

- First version, written against StackConnect 0.9.0 (16 MCP tools; the fixture is from production).
- MCP server `stackconnect` over HTTP at `${STACKCONNECT_URL:-https://connect.stackmade.pl}/api/mcp`, OAuth sign-in in
  the browser.
- Skills: work-the-pipeline, add-contact, review-pipeline. They use follow-up editing, custom fields and the list of
  possible duplicates where the server offers them, and say what to do where it does not.
