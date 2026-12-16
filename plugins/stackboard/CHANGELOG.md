# Changelog — stackboard plugin

Semver of this plugin, independent of StackBoard's own releases. Every change to the plugin bumps
`version` in `.claude-plugin/plugin.json` and adds an entry here; `scripts/check.ts` fails when the two differ.

## 0.1.0 — 2026-12-16

- First version, written against StackBoard 0.18.0 (34 MCP tools).
- MCP server `stackboard` over HTTP at `${STACKBOARD_URL:-https://board.stackmade.pl}/api/mcp`, OAuth sign-in in the
  browser.
- Skills: work-the-board, capture-task, log-time, triage-backlog, ship-release.
