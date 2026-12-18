import { expect, test } from 'bun:test';
import { problems, type Tool } from './check.ts';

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
