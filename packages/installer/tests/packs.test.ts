import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { catalog, detected, removable } from '../src/packs';

import { main } from '../src/commands';
import { skills } from '../src/skills';
import type { execFileSync } from 'node:child_process';

test('every repository skill and configured pack resolves', () => {
  const root = resolve(import.meta.dir, '../../..');
  const files = [...new Bun.Glob('skills/**/SKILL.md').scanSync(root)];
  const repo = catalog(
    readFileSync(root + '/packs.yaml', 'utf8'),
    files.map((path) => [path.replaceAll('\\', '/'), readFileSync(resolve(root, path), 'utf8')]),
  );
  repo.resolve([...repo.edges.keys()]);
});

function skill(name: string, ...needs: string[]): [string, string] {
  return [
    'skills/core/' + name + '/SKILL.md',
    '---\nname: ' + name + '\n---\n## Needs\n' + needs.map((n) => '`' + n + '`').join(', '),
  ];
}

const pack = '{id: first, name: First, description: Test, skills: [alpha, common]}';
const config = 'packs: [' + pack + ']';
const db = catalog(
  'packs: [' + pack + ', {id: second, name: Second, description: Test, skills: [beta, common]}]',
  [
    skill('alpha', 'shared'),
    skill('beta', 'shared', 'extra'),
    skill('shared', 'helper'),
    skill('helper'),
    skill('common', 'helper'),
    skill('extra'),
    skill('standalone'),
  ],
);
const first = db.packs[0]!;
const second = db.packs[1]!;
const both = db.resolve([...first.skills, ...second.skills]);

test('pack membership and overlap', () => {
  expect(both).toEqual(['alpha', 'beta', 'common', 'extra', 'helper', 'shared']);
  expect(removable(db, new Set(both), [first])).toEqual(['alpha']);
  expect(removable(db, new Set(both), [second])).toEqual(['beta', 'extra']);
});
test('partial installs are inferred only from the primary workflow', () => {
  expect(detected(db, new Set(['helper', 'common']))).toEqual([]);
  expect(detected(db, new Set(['beta']))).toEqual([second]);
  expect(removable(db, new Set(['alpha', 'standalone']), [first])).toEqual(['alpha']);
});
test('reject invalid catalogs', () => {
  expect(() => catalog(config, [])).toThrow('Unknown skill');
  expect(() => catalog(config, [skill('alpha', 'alpha')])).toThrow('Circular');
  expect(() => catalog('packs: [' + pack + ',' + pack + ']', [skill('alpha'), skill('common')])).toThrow(
    'duplicate',
  );
  expect(() => catalog(config, [skill('alpha', 'gone')])).toThrow('alpha -> gone');
});
test('validate standalone skills locally without blocking unrelated packs', () => {
  const standalone = catalog(config, [skill('alpha'), skill('common'), skill('other', 'gone')]);
  expect(() => standalone.resolve([...standalone.edges.keys()])).toThrow('other -> gone');
});
test('moves keep identity within discovery depth', () => {
  const [, text] = skill('alpha');
  const moved = (path: string) => catalog(config, [[path, text], skill('common')]);
  expect(moved('skills/core/domain/alpha/SKILL.md').resolve(['alpha'])).toEqual(['alpha']);
  expect(() => moved('skills/core/domain/sub/alpha/SKILL.md')).toThrow('depth');
  expect(() => catalog(config, [['skills/core/alpha/SKILL.md', skill('wrong')[1]]])).toThrow(
    'expected frontmatter name alpha',
  );
});

function fixture(extra: { name: string; renamedFrom?: string }[] = []) {
  const calls: string[][] = [];
  let rows = [
    ...extra.map((row) => ({ ...row, source: 'quinsberry/agent-skills', status: 'tracked' })),
    { name: 'common', source: 'quinsberry/agent-skills', status: 'tracked' },
    { name: 'my_helper.v1', source: 'quinsberry/agent-skills', status: 'tracked' },
    { name: 'other', source: 'another/repo', status: 'tracked' },
  ];
  const execute = (_: string, [, action, ...args]: string[]) => {
    if (!action) throw Error('Missing action');
    if (action === 'list') return JSON.stringify(rows);
    calls.push([action, ...args]);
    if (action === 'add')
      rows.push(
        ...args
          .slice(args.indexOf('--skill') + 1)
          .map((name) => ({ name, source: 'quinsberry/agent-skills', status: 'tracked' })),
      );
    if (action === 'remove') rows = rows.filter((row) => !args.includes(row.name));
    return '';
  };
  return { calls, connect: (global: boolean) => skills(global, execute as typeof execFileSync) };
}

test('declining standalone dependency restoration only updates installed names', async () => {
  const { calls, connect } = fixture();
  let asked = false;
  await main(
    ['update', '-p'],
    connect,
    async () => db,
    async () => {
      asked = true;
      return false;
    },
  );
  expect(asked).toBe(true);
  expect(calls).toEqual([['update', '--project', 'common', 'my_helper.v1']]);
});

test('accepting an add installs only the missing pack skills', async () => {
  const { calls, connect } = fixture();
  await main(
    ['add', 'first', '-p'],
    connect,
    async () => db,
    async () => true,
  );
  const missing = db.resolve(first.skills).filter((name) => name !== 'common');
  expect(calls).toEqual([['add', '--project', 'quinsberry/agent-skills', '--skill', ...missing]]);
});

test('name conflicts identify the skill and change nothing', () => {
  const { calls, connect } = fixture();
  expect(() => connect(false).change('add', ['shared', 'other'])).toThrow(/untracked: other$/);
  expect(calls).toEqual([]);
});

test('remove all includes aliases and excludes other sources', async () => {
  const { calls, connect } = fixture();
  await main(
    ['remove', 'all', '-g'],
    connect,
    async () => db,
    async () => true,
  );
  expect(calls).toEqual([['remove', '--global', 'common', 'my_helper.v1', '--agent', '*', '--yes']]);
});

test('a renamed second workflow retains shared skills when removing first', async () => {
  const { calls, connect } = fixture([
    { name: 'my_second', renamedFrom: 'beta' },
    { name: 'alpha' },
    { name: 'shared' },
  ]);
  await main(
    ['remove', 'first', '-p'],
    connect,
    async () => db,
    async () => true,
  );
  expect(calls).toEqual([['remove', '--project', 'alpha', '--agent', '*', '--yes']]);
});

for (const command of [['add', 'first'], ['update']]) {
  test(command[0] + ' offers the canonical dependency path while preserving aliases', async () => {
    const { calls, connect } = fixture(
      db
        .resolve(first.skills)
        .filter((name) => name !== 'common')
        .map((name) =>
          ['helper', 'alpha'].includes(name) ? { name: 'alias-' + name, renamedFrom: name } : { name },
        ),
    );
    let question = '';
    await main(
      [...command, '-p'],
      connect,
      async () => db,
      async (message) => {
        question = message;
        return false;
      },
    );
    expect(question).toContain('alias-helper');
    expect(question).not.toContain('alias-alpha');
    expect(calls.map((call) => call[0])).toEqual(command[0] === 'update' ? ['update'] : []);
  });
}

test('invalid actions fail before touching the installation', async () => {
  await expect(main(['delete', 'all', '-p'])).rejects.toThrow('agent-skills');
});
