#!/usr/bin/env bun
// Checks the stackboard plugin against the tools the StackBoard MCP server offers.
//
//   bun scripts/check.ts                          # against ${STACKBOARD_URL:-https://board.stackmade.pl}/api/mcp/tools.json
//   bun scripts/check.ts --from fixtures/tools.json
//   bun scripts/check.ts --from https://board.example.com/api/mcp/tools.json
//
// What the skills may write, in backticks (see README, "Writing skills"):
//   `get_task`                         a tool name
//   `update_task(task, stack: "...")`  a call: the tool, then its argument names (values are ignored)
//   `notes_rev`, `assignee: "me"`      an argument on its own: must be an argument of some tool
//   `mcp__plugin_x_y__get_task`        a client-prefixed tool name: checked by the part after the last "__"
// Anything else in backticks (keys like WEB-12, dates, values, camelCase response fields) is not checked.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Tool = { name: string; args: string[]; required: string[] };

const IDENT = /^[a-z][a-z0-9_]*/;

type Span = { s: string; id: string; name: string; rest: string; args?: string[] };

/** The backticked names of a skill text, outside its frontmatter and fenced code. */
function spans(text: string): Span[] {
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?```/g, '');
  const out: Span[] = [];
  for (const [, span] of body.matchAll(/`([^`\n]+)`/g)) {
    const s = span.trim();
    const id = s.match(IDENT)?.[0];
    if (!id) continue;
    const name = id.includes('__') ? id.slice(id.lastIndexOf('__') + 2) : id;
    const rest = s.slice(id.length).trim();
    if (!(rest.startsWith('(') && rest.endsWith(')'))) {
      out.push({ s, id, name, rest });
      continue;
    }
    // Values are dropped: strings, lists and objects (`share: {section: "labels", from: "WEB"}`).
    const inner = rest.slice(1, -1).replace(/"[^"]*"/g, '').replace(/\[[^\]]*\]/g, '').replace(/\{[^}]*\}/g, '');
    const args = inner
      .split(',')
      .map((a) => a.trim().match(IDENT)?.[0])
      .filter((a): a is string => !!a);
    out.push({ s, id, name, rest, args });
  }
  return out;
}

/** Every problem with the tool and argument names one skill text uses. */
export function problems(text: string, tools: Tool[]): string[] {
  const byName = new Map(tools.map((t) => [t.name, t]));
  const allArgs = new Set(tools.flatMap((t) => t.args));
  const out: string[] = [];
  for (const { s, id, name, rest, args } of spans(text)) {
    if (args) {
      const tool = byName.get(name);
      if (!tool) {
        out.push(`unknown tool "${name}" in \`${s}\``);
        continue;
      }
      for (const a of args) if (!tool.args.includes(a)) out.push(`${name} has no argument "${a}" in \`${s}\``);
      for (const r of tool.required)
        if (!args.includes(r)) out.push(`${name} needs "${r}", missing in \`${s}\``);
    } else if (rest === '') {
      // A bare word without "_" is ordinary text (`relates`, `board`); snake_case is a tool or an argument.
      if (id.includes('__')) {
        if (!byName.has(name)) out.push(`unknown tool "${name}" in \`${s}\``);
      } else if (id.includes('_') && !byName.has(id) && !allArgs.has(id))
        out.push(`"${id}" is neither a tool nor an argument`);
    } else if (rest.startsWith(':') && !allArgs.has(id)) {
      out.push(`"${id}" is not an argument of any tool, in \`${s}\``);
    }
  }
  return out;
}

async function load(from: string): Promise<{ version: string; tools: Tool[] }> {
  if (!/^https?:\/\//.test(from)) return JSON.parse(readFileSync(from, 'utf8'));
  const r = await fetch(from, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${from}: HTTP ${r.status}`);
  return r.json();
}

if (import.meta.main) {
  const root = join(import.meta.dir, '..');
  const i = process.argv.indexOf('--from');
  const from =
    i > 0 ? process.argv[i + 1] : `${process.env.STACKBOARD_URL || 'https://board.stackmade.pl'}/api/mcp/tools.json`;
  const list = await load(from);
  if (!Array.isArray(list?.tools) || !list.tools.length) throw new Error(`${from}: no tools in the answer`);

  const plugin = join(root, 'plugins/stackboard');
  const failures: string[] = [];
  const skills = readdirSync(join(plugin, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const d of skills) {
    const file = join(plugin, 'skills', d.name, 'SKILL.md');
    const text = readFileSync(file, 'utf8');
    const name = text.match(/^---\n[\s\S]*?^name:\s*(.+)$/m)?.[1]?.trim();
    // Claude Code takes the skill's name from `name`, opencode from the directory: keep them equal.
    if (name !== d.name) failures.push(`${file}: frontmatter name "${name}" differs from its directory`);
    if (!/^---\n[\s\S]*?^description:\s*\S/m.test(text)) failures.push(`${file}: no description`);
    for (const p of problems(text, list.tools)) failures.push(`${file}: ${p}`);
  }

  // Every change bumps the plugin's version, with a CHANGELOG entry for it on top.
  const { version } = JSON.parse(readFileSync(join(plugin, '.claude-plugin/plugin.json'), 'utf8'));
  const top = readFileSync(join(plugin, 'CHANGELOG.md'), 'utf8').match(/^## \[?(\d+\.\d+\.\d+)/m)?.[1];
  if (top !== version) failures.push(`plugin.json version ${version}, but CHANGELOG.md starts at ${top}`);

  if (failures.length) {
    console.error(failures.join('\n'));
    console.error(`\n${failures.length} problem(s), against ${from} (StackBoard ${list.version})`);
    process.exit(1);
  }
  console.log(`${skills.length} skills OK against ${from} (StackBoard ${list.version}, ${list.tools.length} tools)`);
}
