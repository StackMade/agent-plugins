# Changelog — stackconnect plugin

Semver of this plugin, independent of StackConnect's own releases. Every change to the plugin bumps
`version` in `.claude-plugin/plugin.json` and adds an entry here; `scripts/check.ts` fails when the two differ.

## 0.1.0 — 2026-12-23

- First version, written against StackConnect 0.9.0 (16 MCP tools; the fixture is from production).
- MCP server `stackconnect` over HTTP at `${STACKCONNECT_URL:-https://connect.stackmade.pl}/api/mcp`, OAuth sign-in in
  the browser.
- Skills: work-the-pipeline, add-contact, review-pipeline. They use follow-up editing, custom fields and the list of
  possible duplicates where the server offers them, and say what to do where it does not.
