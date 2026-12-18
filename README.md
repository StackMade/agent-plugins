# StackMade agent plugins

A plugin marketplace from [StackMade](https://stackmade.pl) for Claude Code, with the same plugins for
opencode. The marketplace is named `stackmade`. Its first plugin is **stackboard**, for
[StackBoard](https://board.stackmade.pl), a task board; other StackMade products and general skills will follow.

Public, under the [Apache License 2.0](LICENSE). The plain MCP server works without the plugin too:
`https://board.stackmade.pl/api/mcp`.

| Plugin | Version | What it gives |
|---|---|---|
| [stackboard](plugins/stackboard) | 0.4.0 | StackBoard's MCP server and eleven skills |

## Install in Claude Code

In a Claude Code session:

```
/plugin marketplace add StackMade/agent-plugins
/plugin install stackboard@stackmade
```

From the shell:

```sh
claude plugin marketplace add StackMade/agent-plugins
claude plugin install stackboard@stackmade
```

Both install for the user (every project). Add `--scope project` to both shell commands to record the marketplace
and the plugin in the project's `.claude/settings.json` instead, so everyone on the project gets them.

Background updates of third-party marketplaces are off by default: update with `/plugin` → Marketplaces, or
`claude plugin marketplace update stackmade`.

### Sign in

The plugin adds the MCP server `stackboard` (in `/mcp` it shows as `plugin:stackboard:stackboard`). It uses OAuth
with dynamic client registration: run `/mcp`, pick the server, choose to authenticate and sign in to StackBoard in
the browser. Nobody pastes a token.

A personal token from StackBoard's Agents dialog works too, as `Authorization: Bearer …`. The plugin's server does
not take a header, so for a token add the server yourself instead of (or next to) the plugin:

```sh
claude mcp add --transport http stackboard https://board.stackmade.pl/api/mcp --header "Authorization: Bearer $STACKBOARD_TOKEN"
```

### Self-hosted StackBoard

The server address is `${STACKBOARD_URL:-https://board.stackmade.pl}/api/mcp` (`plugins/stackboard/.mcp.json`).
Claude Code expands `${VAR:-default}` in a plugin's MCP `url`, so set `STACKBOARD_URL` in the environment Claude
Code starts in:

```sh
export STACKBOARD_URL=https://board.example.com
```

An empty `STACKBOARD_URL` counts as set and gives a broken address: unset it rather than leave it empty.

## Install in opencode

opencode reads the same MCP server and the same skill files. There is no copy: opencode points at the skill
directory of the plugin in a clone of this repository.

1. Clone the repository anywhere, for example:

   ```sh
   git clone https://github.com/StackMade/agent-plugins ~/.local/share/stackmade-agent-plugins
   ```

2. Put this in `~/.config/opencode/opencode.json` for every project, or in `opencode.json` at the project root for
   one project (merge it with what the file already has):

   ```json
   {
     "$schema": "https://opencode.ai/config.json",
     "mcp": {
       "servers": {
         "stackboard": {
           "type": "remote",
           "url": "https://board.stackmade.pl/api/mcp"
         }
       }
     },
     "skills": ["~/.local/share/stackmade-agent-plugins/plugins/stackboard/skills"]
   }
   ```

3. Sign in: `opencode mcp auth stackboard` (or `/mcps` in the TUI). OAuth is on for remote servers by default.
4. Update the skills with `git -C ~/.local/share/stackmade-agent-plugins pull`.

Self-hosted: opencode's `{env:NAME}` has no default value (an unset variable becomes an empty string), so write
your server's address into `url` instead of using `STACKBOARD_URL`. With a personal token instead of OAuth:
`"oauth": false, "headers": { "Authorization": "Bearer {env:STACKBOARD_TOKEN}" }`.

## The stackboard skills

They tell the agent which StackBoard MCP tools to call and how; the agent answers in the user's language (StackBoard
speaks Polish and English). In Claude Code they are `/stackboard:<name>`; both agents also pick them up on their own
when a request fits.

| Skill | What it does | Tools |
|---|---|---|
| `work-the-board` | Finds the next task, moves it to In progress, records what was done, then moves it to Review or completes it; hands out links to a task or a view | `search_tasks`, `get_board`, `get_task`, `update_task`, `comment_task`, `complete_task` |
| `capture-task` | Writes a task from the conversation: board, title, type, labels, notes, links, subtasks, the idea it was born from | `list_boards`, `get_board`, `search_tasks`, `create_task`, `link_tasks`, `update_task` |
| `split-story` | Splits a story into subtasks under its card, carries them, reports progress from them | `get_task`, `create_task`, `update_task`, `complete_task`, `search_tasks`, `get_time` |
| `work-an-idea` | Takes an idea from New through Discussion to a decision (accepted into tasks, or rejected with a reason); traces tasks to their idea | `manage_ideas`, `get_task`, `create_task`, `update_task` |
| `group-into-epics` | Groups a board's tasks into epics, puts tasks in them, reports each epic's progress, closes an epic when done or dropped | `manage_epics`, `search_tasks`, `update_task`, `create_task`, `get_board`, `get_task` |
| `log-time` | Logs time the user states, never a guess or the agent's own running time; shows time logged | `log_time`, `get_time`, `search_tasks` |
| `triage-backlog` | Finds duplicates, missing type or labels, stale tasks and ideas filed as tasks, proposes changes, applies them only after a yes | `get_board`, `search_tasks`, `get_task`, `board_history`, `update_task`, `link_tasks`, `unlink_tasks`, `manage_ideas` |
| `ship-release` | A release is a milestone named after its tag: add it, put tasks under it, release it the day it is live, complete its tasks, write release notes | `manage_milestones`, `update_task`, `complete_task`, `manage_ideas` |
| `share-project-setup` | Puts boards into a project and makes them share its workflow, task types or labels, or stop | `list_projects`, `get_board`, `create_project`, `create_board`, `update_project`, `update_board` |
| `publish-board` | Makes a board readable by anyone with its public link, closes it, keeps comments private there | `get_board`, `update_board`, `comment_task` |
| `connect-chat-channel` | Posts a board's events to a Teams, Slack, Discord, Mattermost or Google Chat channel through its incoming webhook; chooses events, tests, pauses, fixes a broken URL, removes | `manage_channels` |

Written against **StackBoard 0.31.0** (37 MCP tools).

## The skill check

`scripts/check.ts` reads every skill of the stackboard plugin, takes each tool and argument name it mentions, and
fails if the StackBoard server does not have it. It also checks that each skill's `name` matches its directory and
that the plugin's version and the top of its CHANGELOG agree.

It also checks coverage the other way round: every tool the server offers, and every argument of it, must be in some
skill, or be listed in `scripts/left-out.json` with a reason. A tool counts when a skill names or calls it; an argument
counts when a skill calls its tool with it, or names it on its own in a skill that names its tool. A left-out tool may
still be named, but its arguments need no skill. An entry for a tool or argument that is gone, or that the skills now
cover, fails too, so the list stays true. When StackBoard adds a tool or an argument, the weekly run against
board.stackmade.pl fails and names it: teach a skill, or leave it out with a reason.

```sh
bun run check                                     # against $STACKBOARD_URL, default https://board.stackmade.pl
bun scripts/check.ts --from fixtures/tools.json   # against the fixture
bun scripts/check.ts --from https://board.example.com/api/mcp/tools.json
bun run test                                      # the check's own tests
```

The tool list comes from `GET /api/mcp/tools.json` on the StackBoard server (public, no token):
`{ "version", "tools": [{ "name", "description", "args", "required" }] }`, live since StackBoard 0.19.0.
`fixtures/tools.json` is a copy of it, so the check runs offline and CI sees when the server changes. Refresh it after
a StackBoard release that changes the tools: `curl -s https://board.stackmade.pl/api/mcp/tools.json > fixtures/tools.json`.

### Writing skills

The check reads names in backticks:

- `` `get_task` ``: a tool.
- `` `update_task(task, stack: "In progress")` ``: a call. The tool must exist, each argument name must be one of its
  arguments, and its required arguments must be there. Values (strings, `[lists]`, `{objects}`) are not checked.
- `` `notes_rev` `` or `` `assignee: "me"` ``: an argument on its own; it must belong to some tool.
- `` `mcp__plugin_stackboard_stackboard__get_task` ``: a client-prefixed name, checked by the part after `__`.

Other backticked text (task keys, dates, values, camelCase fields of answers such as `notesRev`) is not checked.

### Validate

```sh
claude plugin validate . --strict
claude plugin validate ./plugins/stackboard --strict
```

The GitHub workflow `.github/workflows/check.yml` runs the check's tests, the check (names and coverage) against the
fixture and against board.stackmade.pl, and both validations, on every push and weekly.

## Add a plugin

1. Create `plugins/<name>/` with `.claude-plugin/plugin.json` (`name`, `version`, `description`, `homepage`), a
   `CHANGELOG.md`, and its components: `skills/<skill>/SKILL.md`, `.mcp.json`, `agents/`, `commands/`, `hooks/`.
2. Add it to `plugins` in `.claude-plugin/marketplace.json` with `"source": "./plugins/<name>"`. Keep `version` in
   `plugin.json` only; validate warns when the two disagree.
3. Run `claude plugin validate . --strict` and `claude plugin validate ./plugins/<name> --strict`.
4. If it ships skills for opencode too, add its `skills` directory to the opencode instructions above.
5. If its skills name MCP tools, give it a check like `scripts/check.ts`.

## Versioning

Each plugin has its own semver in its `.claude-plugin/plugin.json` and its own `CHANGELOG.md`. Every change to a
plugin bumps its version and adds a changelog entry: Claude Code keeps an installed plugin until its version
changes. Plugin versions do not follow StackBoard's release tags, because this marketplace is not only StackBoard;
each changelog says which StackBoard version its skills were written against.

## Docs followed

Checked on 2026-12-16:

- Claude Code 2.1.346 and the docs at code.claude.com/docs/en/plugins (marketplace reference, manifest
  reference, components, host-marketplace, CLI reference), /mcp and /skills. The pages carry no version.
- opencode v2.5.1 and the V2 docs at opencode.ai/docs (mcp-servers, skills, config, migrate-v1).

## License

Apache License 2.0, see [LICENSE](LICENSE). Copyright StackMade.
