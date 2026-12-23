import { expect, test } from 'bun:test';
import { problems, type Tool, toolsUrl, uncovered } from './check.ts';

const tools: Tool[] = [
  { name: 'get_task', args: ['task', 'board'], required: ['task'] },
  { name: 'update_task', args: ['task', 'board', 'stack', 'notes', 'notes_rev'], required: ['task'] },
];
const check = (s: string) => problems(s, tools);

test('accepts known tools, calls, arguments and plain text', () => {
  expect(
    check(
      '---\nname: x\n---\nUse `get_task`, `update_task(task, stack: "In, progress", notes_rev)`, `notes_rev`, ' +
        '`stack: "Done"`, `mcp__plugin_stackboard_stackboard__get_task`, `WEB-12`, `notesRev`, `relates`.',
    ),
  ).toEqual([]);
});

test('rejects an unknown tool, argument or missing required argument', () => {
  expect(check('`frobnicate_task`')).toHaveLength(1);
  expect(check('`frobnicate(task)`')).toHaveLength(1);
  expect(check('`mcp__plugin_stackboard_stackboard__frobnicate`')).toHaveLength(1);
  expect(check('`update_task(task, colour: "red")`')).toEqual(['update_task has no argument "colour" in `update_task(task, colour: "red")`']);
  expect(check('`update_task(stack)`')).toEqual(['update_task needs "task", missing in `update_task(stack)`']);
  expect(check('`colour: "red"`')).toHaveLength(1);
});

test('ignores fenced code blocks', () => {
  expect(check('```\n`frobnicate_task`\n```')).toEqual([]);
});

test('drops object values from a call', () => {
  expect(check('`update_task(task, stack: {a: 1, colour: 2})`')).toEqual([]);
});

test('coverage names a tool or argument no skill mentions, unless left out with a reason', () => {
  const none = { tools: {}, args: {} };
  expect(uncovered(['`get_task(task, board)` and `update_task(task, board, stack, notes)`, `notes_rev`'], tools, none)).toEqual([]);
  expect(uncovered(['`get_task(task)`'], tools, none)).toEqual([
    'argument "board" of get_task is in no skill: mention it, or add "get_task.board" to the left-out arguments',
    'tool "update_task" is in no skill: mention it in one, or add it to the left-out tools with a reason',
  ]);
  // A bare argument counts only in a skill that names its tool.
  expect(uncovered(['`get_task(task, board)`', '`update_task(task, board, stack, notes)`', '`notes_rev`'], tools, none)).toEqual([
    'argument "notes_rev" of update_task is in no skill: mention it, or add "update_task.notes_rev" to the left-out arguments',
  ]);
  expect(
    uncovered(['`get_task(task)`'], tools, { tools: { update_task: 'not yet' }, args: { 'get_task.board': 'ambiguous keys only' } }),
  ).toEqual([]);
});

test('coverage rejects a stale or unexplained left-out entry', () => {
  const all = '`get_task(task, board)` `update_task(task, board, stack, notes, notes_rev)`';
  expect(uncovered([all], tools, { tools: { gone: 'x', update_task: 'x' }, args: { 'get_task.board': '' } })).toEqual([
    'left-out tool "gone" is not a tool any more: remove it from the list',
    'left-out tool "update_task" and all its arguments are in a skill now: remove it from the list',
    'left-out argument "get_task.board" has no reason',
    'left-out argument "get_task.board" is in a skill now: remove it from the list',
  ]);
});

test('takes the tool list from the server of .mcp.json, its variable set, empty or missing', () => {
  const mcp = { mcpServers: { x: { url: '${X_URL:-https://x.example}/api/mcp' } } };
  expect(toolsUrl(mcp, {})).toBe('https://x.example/api/mcp/tools.json');
  expect(toolsUrl(mcp, { X_URL: '' })).toBe('https://x.example/api/mcp/tools.json');
  expect(toolsUrl(mcp, { X_URL: 'http://localhost:1' })).toBe('http://localhost:1/api/mcp/tools.json');
});
