# Changelog — stackboard plugin

Semver of this plugin, independent of StackBoard's own releases. Every change to the plugin bumps
`version` in `.claude-plugin/plugin.json` and adds an entry here; `scripts/check.ts` fails when the two differ.

## 0.9.0 — 2026-12-26

Written against StackBoard 2026.52.17 (shorter answers, SBD-200; `batch_tasks`, SBD-201; `get_task` with `tasks`, SBD-202;
`update_task` with `comment`, SBD-203; 40 MCP tools). The fixture is production's tool list of 2026.52.17. These skills
need that version: an older self-hosted server does not know the new tool and arguments.

- work-the-board: a new part, "Change many tasks"; several tasks read in one call; a comment goes with the change.
- capture-task, split-story, triage-backlog, ship-release: many tasks go through `batch_tasks`.
- ship-release: release notes come from the list of one version; released versions are lines in the full list.

## 0.8.0 — 2026-12-26

Written against StackBoard 2026.52.16 (`get_dependencies`, SBD-199; 39 MCP tools). The fixture is production's tool list
of 2026.52.16.

- work-the-board: a new part, "Plan the order": what can start now, what waits for what, loops and missing links.
- capture-task: tasks where one must come first are linked with `blocks`, not only in the notes.

## 0.7.0 — 2026-12-26

Written against StackBoard 2026.52.12 (likes on tasks, SBD-194; 38 MCP tools). The fixture is production's tool list of
2026.52.12.

- triage-backlog: `search_tasks` with `sort: "likes"` finds what users want most.
- work-the-board: likes a task, or takes the like back, when the user says so.
- publish-board: readers see the number of likes, and anyone signed in can like a task.

## 0.6.0 — 2026-12-25

- The MCP server's default address is `https://app.board.stackmade.pl/api/mcp`, StackBoard's own host (SBD-144). A client
  that used `https://board.stackmade.pl` signs in once more after the update. The old address still answers for now and
  will be switched off: change it wherever you wrote it yourself (`claude mcp add`, `opencode.json`).

## 0.5.0 — 2026-12-24

Written against StackBoard 2026.52.2 (links to other apps, SBD-145; milestone and epic events, SBD-146; connections
limited to chosen boards, SBD-149; 38 MCP tools). The fixture is production's tool list of 2026.52.2.

- capture-task: `manage_external_links` list, add, edit, remove, on a task or on the board itself; what a sign-in limited
  to chosen boards cannot do.
- work-the-board: reads a task's `externalLinks`.
- publish-board: readers of a public board do not get those links.
- connect-chat-channel: six more events, `milestone.*` and `epic.*`.

## 0.4.0 — 2026-12-18

Written against StackBoard 0.31.0 (epic keys, SBD-116; watching tasks, SBD-113; 37 MCP tools). The fixture is
production's tool list of 0.31.0.

- group-into-epics: every epic has a key, `SBD-E3`, never given twice; refer to epics by it. `manage_epics`, `update_task`,
  `create_task` and `search_tasks` take it as `epic` (a key wins over a name), answers carry `key` and `epicKey`, and a
  `search_tasks` query of an epic key ranks that epic's tasks first.
- work-the-board: reads a task's `epicKey`, and watches a task it hands to Review and must follow
  (`update_task watch`, `get_task` `watching`); assignee and creator watch by themselves.
- triage-backlog: proposes epics by their key.

## 0.3.0 — 2026-12-18

Written against StackBoard 0.29.0 (chat channels, SBD-73 and SBD-74; 37 MCP tools); the fixture is from production.

- New skill connect-chat-channel: `manage_channels` list, add, edit, test, remove; `platform` (teams, slack, discord,
  mattermost, googlechat), `url`, `events`, `active`; where each chat app keeps its incoming webhook URL, that the URL is
  a secret, and what `broken` means.

## 0.2.0 — 2026-12-18

Written against StackBoard 0.27.0 (36 MCP tools; the fixture is from production); catches up with 0.19.0
to 0.27.0.

- New skill group-into-epics (0.27.0): `manage_epics` list, add, edit, close, reopen, remove; `epic` on create_task
  and update_task; `search_tasks epic`, `"none"` included; the Epics view's address. The other skills know the
  `epic` of a task, `&view=epics`, epics in triage, and that a milestone says when and an epic says what.
- New skills: split-story (subtasks under their card, progress from them), work-an-idea (`manage_ideas` from New
  through Discussion to an accepted or rejected decision, `born_from`, `bornFrom`, `search_tasks idea`), share-project-setup (workflow,
  types and labels shared by a project, `update_project share`, `update_board follow_project`, who may add and who may
  rename), publish-board (`update_board public`, `publicUrl`, `comment_task private`).
- work-the-board: reads `bornFrom`, completes subtasks, marks internal comments private on a public board, and hands
  out links to a task or a view (`?board=…&view=list|calendar|timeline|releases|ideas…`).
- capture-task: ideas apart from tasks, `born_from`, `start`, `sprint` and `repeat`, the new task's `url`.
- triage-backlog: ideas filed as tasks become ideas (`from_task`), top-level tasks only, label filter, `unlink_tasks`,
  older history, and the confirm round of `delete_task`.
- ship-release: the Releases view's address and which ideas a version delivered.
- log-time: `board` for an ambiguous key.
- `scripts/check.ts` also fails when a tool or argument of the server is in no skill and not in
  `scripts/left-out.json` (23 entries, each with its reason).

## 0.1.1 — 2026-12-16

- Checked against StackBoard 0.19.0, which now serves `/api/mcp/tools.json`; no skill changed.
- `privacyPolicyUrl` points at StackBoard's privacy policy, which the plugin directory asks of a plugin with a remote
  MCP server.

## 0.1.0 — 2026-12-16

- First version, written against StackBoard 0.18.0 (34 MCP tools).
- MCP server `stackboard` over HTTP at `${STACKBOARD_URL:-https://board.stackmade.pl}/api/mcp`, OAuth sign-in in the
  browser.
- Skills: work-the-board, capture-task, log-time, triage-backlog, ship-release.
