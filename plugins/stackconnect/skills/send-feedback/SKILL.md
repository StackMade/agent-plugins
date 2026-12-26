---
name: send-feedback
description: Report a problem with StackConnect itself, or an idea for it, on its public board, and see what others sent and where it stands. Use when the user says something in StackConnect is broken, missing or awkward and wants its makers to know, asks to send feedback, a bug report or a feature request, or asks what became of one. Not for a customer's complaint or work on a deal.
---

# Send feedback on StackConnect

Uses the tools of the `stackconnect` MCP server. Your client may show them with a prefix
(for example `mcp__plugin_stackconnect_stackconnect__feedback`); the names below are the tool names on the server.
Answer the user in the language they write in.

## Anyone can read it

A report is public the moment it is sent, on a board anyone with the link reads, and no tool here takes it back.

- Send only when the user asked for it. When a tool fails or something is missing during other work, you may offer a
  report; do not send one on your own.
- Leave out everything that comes from a workspace: names of people and companies, contacts, amounts, deal and investment
  keys, file names, addresses. Say what happened in general words ("a deal with two people"), and shorten error messages
  that carry such data.
- Who sent it is not shown. A name in the text would be.

## Look first

- `feedback(op: "list", find: "export")` finds reports by key or by words in the title and text. The words must appear
  exactly as typed, so try one short word, then another, in Polish and in English. `kind: "issue"` or `kind: "idea"`
  narrows the list; without `find` it shows all, up to 50.
- The same thing is there already: show the user where it stands and the answers, with the board's `url`. A second report
  adds nothing.

## Send

1. Write a title that names the problem or the wish, and a `text` in Markdown. For an issue: what the user did, what
   happened, what they expected. For an idea: what it is for.
2. Show the user the exact title and text, say that it will be public and cannot be taken back, and wait for a yes. After
   any change show it again.
3. `feedback(op: "send", kind: "issue", title: "...", text: "...")`. One report for one thing.
4. An answer that the server takes no reports means they are not set up there. Tell the user; do not put the report on a
   board with StackBoard's own tools instead.
5. No clear answer, for example a timeout: list again before you send a second time.

## Report

What was sent, with the key and `url` the answer gives, or which existing report already covers it.
