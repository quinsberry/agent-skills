import { expect, test } from 'bun:test';
import { getSupportedAgents } from 'skills';
import { parseOptions } from '../src/options';

test('collects variadic agents up to the next flag', () => {
  const args = ['update', '-g', '--yes', '--agent', 'codex', 'claude-code', '--prune', '--bypass-audit'];
  expect(parseOptions(args)).toEqual({
    action: 'update',
    ids: [],
    global: true,
    project: false,
    yes: true,
    prune: true,
    agents: ['codex', 'claude-code'],
    bypassAudit: true,
  });
  expect(parseOptions(['add', '-a', 'codex', '-a', '*', '-py', '--', 'some-pack'])).toMatchObject({
    ids: ['some-pack'],
    agents: ['codex', '*'],
  });
  expect(parseOptions(['add', '--agent=codex', 'some-pack']).ids).toEqual(['some-pack']);
});

test('invocations without the new flags keep their meaning', () => {
  expect(parseOptions([])).toMatchObject({ action: undefined, ids: [], yes: false, agents: [] });
  expect(parseOptions(['-g', 'remove', 'one', 'two'])).toMatchObject({
    action: 'remove',
    ids: ['one', 'two'],
    global: true,
  });
});

const invalid: [string, string][] = [
  ['--yes -g', '--yes only works with: add, update, remove'],
  ['list -g --yes', '--yes only works with'],
  ['list --agent codex', '--agent only works with: add, update'],
  ['remove all -g --agent codex', '--agent only works with: add, update'],
  ['add all --prune', '--prune only works with: update'],
  ['remove all --prune', '--prune only works with: update'],
  ['remove all --bypass-audit', '--bypass-audit only works with: add, update'],
  ['update --yes', 'explicit scope'],
  ['add -g --yes', 'needs pack names or all'],
  ['remove -g --yes', 'needs pack names or all'],
  ['update -g -p --yes', 'agent-skills [add'],
  ['update some-pack', 'agent-skills [add'],
  ['add -g --yes --agent codex some-pack', 'Unknown agent: some-pack. Put pack names before --agent.'],
  ['update --agent', 'argument missing'],
  ['update --agent --prune', 'argument is ambiguous'],
  ['update --agent=', '--agent needs at least one name'],
  ['update --unknown', "Unknown option '--unknown'"],
];
for (const [command, message] of invalid)
  test('rejects: ' + command, () => expect(() => parseOptions(command.split(' '))).toThrow(message));

test('rejects agents without global skills only for global installations', () => {
  const agent = getSupportedAgents().find((item) => !item.globalSkillsDir)!.id;
  expect(() => parseOptions(['update', '-g', '--agent', agent])).toThrow('use --project: ' + agent);
  expect(parseOptions(['update', '-p', '--agent', agent]).agents).toEqual([agent]);
  expect(parseOptions(['update', '-g', '--agent', '*']).agents).toEqual(['*']);
});
