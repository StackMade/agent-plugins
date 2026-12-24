---
name: connect-chat-channel
description: Connect a StackBoard board to a chat channel - Microsoft Teams, Slack, Discord, Mattermost or Google Chat - so new tasks, moves and comments arrive there as short messages; choose the events, send a test, pause, fix or remove a channel. Use when the user asks to post board updates to Slack, Teams, Discord, Mattermost or Google Chat, or why messages stopped arriving there.
---

# Connect a chat channel

Uses the tools of the `stackboard` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackboard_stackboard__manage_channels`); the names below are the tool names on the server.
Answer the user in the language they write in. StackBoard speaks Polish and English.

A channel posts a board's events into a chat through the channel's incoming webhook URL: one short message per event
(task key and title, stack, who, a link), in the language of whoever added the channel. Only the board's owner manages
channels; a channel shows only that board, nothing from others.

## Look first

- `manage_channels(board, op: "list")`: each channel's `id`, `platform`, `url` (only its host: the rest is a secret
  and never comes back), `events`, `active`, `broken` and how the `last` message went. An `off` answer means the
  server has no key to keep webhook URLs with: nothing can be added there; say so.

## Get the URL from the user

The user creates the incoming webhook in the chat app and pastes its URL; you cannot create one. Where it lives:

- Microsoft Teams: the channel's Workflows, template "Send webhook alerts to a channel" (or a flow with "When a Teams
  webhook request is received"); its URL is on `logic.azure.com` or `powerplatform.com`. Old Office 365 connector
  URLs (`webhook.office.com`) are retired and refused.
- Slack: an app with Incoming Webhooks, hooks.slack.com/services/….
- Discord: channel settings, Integrations, Webhooks, discord.com/api/webhooks/….
- Mattermost: Integrations, Incoming Webhooks, <their server>/hooks/….
- Google Chat: the space's Apps and integrations, Webhooks, chat.googleapis.com/v1/spaces/…/messages?….

The URL lets anybody post to that channel: do not repeat it back, log it or put it in a task.

## Add and check

- `manage_channels(board, op: "add", platform: "slack", url: "...")`. `platform` is `teams`, `slack`, `discord`,
  `mattermost` or `googlechat`. A URL of another platform, plain http or a private address is refused.
- Events default to a task created, moved and commented on; a move into the last stack is "done". To choose others,
  pass `events`, e.g. `["task.created", "task.moved", "task.updated"]`: `task.updated` covers assigning, and every
  other edit too, so add it only when the user wants that.
- News of the plan itself: `milestone.created`, `milestone.updated` (a release is one), `milestone.removed`, and the same
  three of `epic`. A channel keeps the events it was saved with, so an older one gets these only when you add them.
- Then `manage_channels(board, op: "test", channel)` and tell the user to look in the chat; the answer says how the
  test went (`last`).

## Change, fix, remove

- `channel` is the channel's `id`, or its platform when the board has one channel of it.
- Other events: `manage_channels(board, op: "edit", channel, events: [...])`.
- Pause or resume: `manage_channels(board, op: "edit", channel, active: false)`, or `active: true`.
- `broken`: the platform said the URL is gone (the webhook was deleted there). Ask for a new URL and pass it:
  `manage_channels(board, op: "edit", channel, url: "...")` resumes it. A `last` that failed without `broken` is
  retried by itself for some hours.
- `manage_channels(board, op: "remove", channel)` stops it at once, with what it still had to send: only on the
  user's word.
