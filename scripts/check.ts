#!/usr/bin/env bun
// Checks each plugin's skills against the tools its MCP server offers.
//
//   bun scripts/check.ts                          # every plugin, against <the url in its .mcp.json>/tools.json
//   bun scripts/check.ts --fixtures               # every plugin, against fixtures/<plugin>.json
//   bun scripts/check.ts stackboard               # one plugin
//   bun scripts/check.ts stackboard --from https://board.example.com/api/mcp/tools.json   # or a file
//
// What the skills may write, in backticks (see README, "Writing skills"):
//   `get_task`                         a tool name
//   `update_task(task, stack: "...")`  a call: the tool, then its argument names (values are ignored)
//   `notes_rev`, `assignee: "me"`      an argument on its own: must be an argument of some tool
//   `mcp__plugin_x_y__get_task`        a client-prefixed tool name: checked by the part after the last "__"
// Anything else in backticks (keys like WEB-12, dates, values, camelCase response fields) is not checked.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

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

/** Tools and arguments left out of the skills on purpose, each with its reason. */
export type LeftOut = { tools: Record<string, string>; args: Record<string, string> };

/**
 * What the skills do not mention, and what the left-out list names wrongly. A tool is mentioned when a skill names it
 * or calls it. An argument is mentioned when a skill calls its tool with it, or names it on its own (`notes_rev`,
 * `private: true`) in a skill that also names its tool. A left-out tool may still be named (to warn about it, say),
 * but its arguments need no skill.
 */
export function uncovered(texts: string[], tools: Tool[], leftOut: LeftOut): string[] {
  const named = new Set<string>();
  const passed = new Set<string>(); // "tool.arg"
  for (const text of texts) {
    const here = spans(text);
    const toolsHere = new Set(here.filter((x) => x.args || x.rest === '').map((x) => x.name));
    for (const x of here) {
      if (x.args) for (const a of x.args) passed.add(`${x.name}.${a}`);
      if (x.args || x.rest === '') named.add(x.name);
      if (!x.args && (x.rest === '' || x.rest.startsWith(':')))
        for (const t of tools) if (toolsHere.has(t.name) && t.args.includes(x.id)) passed.add(`${t.name}.${x.id}`);
    }
  }
  const out: string[] = [];
  const byName = new Map(tools.map((t) => [t.name, t]));
  for (const t of tools) {
    if (t.name in leftOut.tools) continue;
    if (!named.has(t.name)) {
      out.push(`tool "${t.name}" is in no skill: mention it in one, or add it to the left-out tools with a reason`);
      continue;
    }
    for (const a of t.args)
      if (!passed.has(`${t.name}.${a}`) && !(`${t.name}.${a}` in leftOut.args))
        out.push(`argument "${a}" of ${t.name} is in no skill: mention it, or add "${t.name}.${a}" to the left-out arguments`);
  }
  for (const [name, why] of Object.entries(leftOut.tools)) {
    if (!why.trim()) out.push(`left-out tool "${name}" has no reason`);
    if (!byName.has(name)) out.push(`left-out tool "${name}" is not a tool any more: remove it from the list`);
    else if (named.has(name) && byName.get(name)?.args.every((a) => passed.has(`${name}.${a}`)))
      out.push(`left-out tool "${name}" and all its arguments are in a skill now: remove it from the list`);
  }
  for (const [key, why] of Object.entries(leftOut.args)) {
    const [tool, arg] = key.split('.');
    if (!why.trim()) out.push(`left-out argument "${key}" has no reason`);
    if (!byName.get(tool)?.args.includes(arg)) out.push(`left-out argument "${key}" does not exist: remove it from the list`);
    else if (tool in leftOut.tools) out.push(`left-out argument "${key}" is under a left-out tool: remove it from the list`);
    else if (passed.has(key)) out.push(`left-out argument "${key}" is in a skill now: remove it from the list`);
  }
  return out;
}

async function load(from: string): Promise<{ version: string; tools: Tool[] }> {
  if (!/^https?:\/\//.test(from)) return JSON.parse(readFileSync(from, 'utf8'));
  const r = await fetch(from, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${from}: HTTP ${r.status}`);
  return r.json();
}

/** The tool list beside the plugin's MCP server, with `${VAR:-default}` in its url filled in as Claude Code does. */
export function toolsUrl(mcp: { mcpServers: Record<string, { url: string }> }, env: Record<string, string | undefined>): string {
  const [server] = Object.values(mcp.mcpServers);
  return `${server.url.replace(/\$\{(\w+):-([^}]*)\}/g, (_, name, fallback) => env[name] || fallback)}/tools.json`;
}

const root = join(import.meta.dir, '..');
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8'));

/** Checks one plugin and prints the outcome; false when something is wrong. */
async function check(plugin: string, from: string): Promise<boolean> {
  const list = await load(from);
  if (!Array.isArray(list?.tools) || !list.tools.length) throw new Error(`${from}: no tools in the answer`);

  const dir = join(root, 'plugins', plugin);
  const failures: string[] = [];
  const skills = readdirSync(join(dir, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory());
  const texts: string[] = [];
  for (const d of skills) {
    const file = join(dir, 'skills', d.name, 'SKILL.md');
    const text = readFileSync(file, 'utf8');
    texts.push(text);
    const name = text.match(/^---\n[\s\S]*?^name:\s*(.+)$/m)?.[1]?.trim();
    // Claude Code takes the skill's name from `name`, opencode from the directory: keep them equal.
    if (name !== d.name) failures.push(`${file}: frontmatter name "${name}" differs from its directory`);
    if (!/^---\n[\s\S]*?^description:\s*\S/m.test(text)) failures.push(`${file}: no description`);
    for (const p of problems(text, list.tools)) failures.push(`${file}: ${p}`);
  }

  // Every tool and argument the server offers is in some skill, or left out on purpose (scripts/left-out/<plugin>.json).
  const leftOut: LeftOut = json(join(root, 'scripts/left-out', `${plugin}.json`));
  for (const p of uncovered(texts, list.tools, leftOut)) failures.push(`coverage: ${p}`);

  // Every change bumps the plugin's version, with a CHANGELOG entry for it on top.
  const { version } = json(join(dir, '.claude-plugin/plugin.json'));
  const top = readFileSync(join(dir, 'CHANGELOG.md'), 'utf8').match(/^## \[?(\d+\.\d+\.\d+)/m)?.[1];
  if (top !== version) failures.push(`plugin.json version ${version}, but CHANGELOG.md starts at ${top}`);

  if (failures.length) {
    console.error(failures.join('\n'));
    console.error(`\n${plugin}: ${failures.length} problem(s), against ${from} (server ${list.version})`);
    return false;
  }
  const left = Object.keys(leftOut.tools).length + Object.keys(leftOut.args).length;
  console.log(`${plugin}: ${skills.length} skills OK, every tool and argument covered (${left} left out on purpose), against ${from} (server ${list.version}, ${list.tools.length} tools)`);
  return true;
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: { from: { type: 'string' }, fixtures: { type: 'boolean' } },
    allowPositionals: true,
  });
  if (values.from && positionals.length !== 1) throw new Error('--from needs the name of one plugin');
  const plugins = positionals.length
    ? positionals
    : readdirSync(join(root, 'plugins'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  let ok = true;
  for (const p of plugins) {
    const from =
      values.from ??
      (values.fixtures
        ? join(root, 'fixtures', `${p}.json`)
        : toolsUrl(json(join(root, 'plugins', p, '.mcp.json')), process.env));
    // One server out of reach must not hide the other plugins' results.
    const good = await check(p, from).catch((e) => {
      console.error(`${p}: ${e.message}`);
      return false;
    });
    ok = good && ok;
  }
  if (!ok) process.exit(1);
}
