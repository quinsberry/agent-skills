import { afterAll, expect, test } from 'bun:test';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import type { listSkills } from 'skills';
import { main } from '../src/commands';
import { catalog, source } from '../src/packs';
import { treeHash } from '../src/prune';
import { skills } from '../src/skills';

const temp = mkdtempSync(join(tmpdir(), 'installer-automation-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

function document(name: string, ...needs: string[]): [string, string] {
  const list = needs.map((need) => '`' + need + '`').join(', ');
  return ['skills/core/' + name + '/SKILL.md', '---\nname: ' + name + '\n---\n## Needs\n' + list];
}
// "renamed" replaces "obsolete" as a dependency of "entry".
const db = catalog('packs: [{id: first, name: First, description: Test, skills: [entry]}]', [
  document('entry', 'renamed'),
  document('renamed'),
]);

type Row = { name: string; renamedFrom?: string; source?: string; status?: string };
type Fixture = {
  rows?: Row[];
  outdated?: string[];
  flagged?: string[];
  refs?: Record<string, string>;
  deleted?: string[];
  fail?: (args: string[]) => unknown;
};
/** Runs the installer against a fake official CLI. Records calls that change the installation. */
function fixture({
  rows: initial,
  outdated = [],
  flagged = [],
  refs = {},
  deleted = [],
  fail,
}: Fixture = {}) {
  const changes: string[][] = [];
  const trials: string[][] = [];
  const origins: string[] = [];
  const inputs: unknown[] = [];
  let rows = (initial ?? [{ name: 'entry' }, { name: 'obsolete' }]).map((row) => ({
    source,
    status: 'tracked',
    ...row,
  }));
  const execute = (
    _: string,
    [, action, ...args]: string[],
    options: { cwd?: string; stdio: unknown[] },
  ) => {
    if (action === 'list') return JSON.stringify(rows);
    if (action === 'check') {
      const report = args.slice(2).map((name) => ({
        name,
        ...(deleted.includes(name)
          ? { status: 'skipped', reason: 'Deleted upstream' }
          : { status: outdated.includes(name) ? 'outdated' : 'up_to_date' }),
      }));
      const stdout = JSON.stringify(report);
      if (outdated.length) throw Object.assign(Error('exit 1'), { stdout });
      return stdout;
    }
    const failure = fail?.([action!, ...args]);
    if (failure) throw failure;
    const names = args.slice(args.indexOf('--skill') + 1);
    if (options.cwd) {
      expect(options.cwd).not.toBe(process.cwd());
      trials.push(names);
      origins.push(args[0]!);
      return JSON.stringify(
        names.map((name) => ({
          name,
          status: 'installed',
          security: { flagged: flagged.includes(name) },
        })),
      );
    }
    changes.push([action!, ...args]);
    inputs.push(options.stdio[0]);
    if (action === 'add') rows.push(...names.map((name) => ({ name, source, status: 'tracked' })));
    if (action === 'remove' || args.includes('--prune'))
      rows = rows.filter((row) => !args.includes(row.name));
    return '[]';
  };
  const inspect = async () => ({
    skills: rows.map((row) => ({ ...row, lock: { sourceType: 'github', ref: refs[row.name] } })),
    lockFiles: { project: '', global: '' },
  });
  const run = (
    command: string,
    confirm = async (question: string): Promise<boolean> => {
      throw Error('Unexpected prompt: ' + question);
    },
  ) =>
    main(
      command.split(' '),
      (global) =>
        skills(
          global,
          execute as unknown as typeof execFileSync,
          inspect as unknown as typeof listSkills,
        ),
      async () => db,
      confirm,
    );
  return { changes, trials, origins, inputs, run, names: () => rows.map((row) => row.name) };
}

const verbs = (changes: string[][]) =>
  changes.map((call) => call[0] + (call.includes('--prune') ? '!' : ''));

test('an unattended update replaces a renamed dependency, prunes it last and settles', async () => {
  const { changes, inputs, trials, run, names } = fixture();
  await run('update -p --yes --agent codex claude-code --prune');
  expect(changes).toEqual([
    ['update', '--project', '--source', source, 'entry'],
    [
      'add',
      '--project',
      source,
      '--agent',
      'codex',
      'claude-code',
      '--yes',
      '--json',
      '--skill',
      'renamed',
    ],
    ['update', '--project', '--prune', 'obsolete'],
  ]);
  expect(inputs).toEqual(['ignore', 'ignore', 'ignore']);
  expect(trials).toEqual([['renamed']]);
  expect(names()).toEqual(['entry', 'renamed']);

  changes.length = 0;
  await run('update -p --yes --agent codex claude-code --prune');
  expect(changes).toEqual([['update', '--project', '--source', source, 'entry', 'renamed']]);
  expect(trials).toHaveLength(1);
});

test('obsolete skills stay without --prune', async () => {
  const { changes, run, names } = fixture();
  await run('update -p --yes');
  expect(verbs(changes)).toEqual(['update', 'add']);
  expect(names()).toContain('obsolete');
});

test('a finding on an added or updated skill stops the run before any change', async () => {
  for (const state of [{ flagged: ['renamed'] }, { flagged: ['entry'], outdated: ['entry'] }]) {
    const { changes, run } = fixture(state);
    await expect(run('update -p --yes --prune')).rejects.toThrow('add --bypass-audit');
    expect(changes).toEqual([]);
  }
  const { changes, run } = fixture({ rows: [], flagged: ['renamed'] });
  await expect(run('add first -g --yes')).rejects.toThrow('Security findings, nothing changed: renamed');
  expect(changes).toEqual([]);
});

test('a finding on an unchanged skill does not block the run', async () => {
  const { trials, run } = fixture({ flagged: ['entry'] });
  await run('update -p --yes');
  expect(trials).toEqual([['renamed']]);
});

test('an updated alias is audited under its upstream name', async () => {
  const rows = [{ name: 'my-entry', renamedFrom: 'entry' }, { name: 'renamed' }];
  const { trials, run } = fixture({ rows, outdated: ['my-entry'] });
  await run('update -p --yes');
  expect(trials).toEqual([['entry']]);
});

test('--bypass-audit skips the check and reaches the official CLI', async () => {
  const { changes, trials, run } = fixture({ flagged: ['renamed'] });
  await run('update -p --yes --bypass-audit');
  expect(trials).toEqual([]);
  expect(changes.every((call) => call.includes('--bypass-audit'))).toBe(true);
  expect(changes[0]).not.toContain('--yes');
});

test('an audit that cannot run stops before any change', async () => {
  const failed = Object.assign(Error('exit 1'), {
    stdout: JSON.stringify([{ status: 'failed', error: 'no network' }]),
  });
  const { changes, run } = fixture({ fail: () => failed });
  await expect(run('update -p --yes')).rejects.toThrow('no network');
  expect(changes).toEqual([]);
});

test('a failed replacement keeps the obsolete skill, and a rerun recovers', async () => {
  let broken = true;
  const rejected = Object.assign(Error('exit 1'), {
    stdout: JSON.stringify([{ name: 'renamed', status: 'failed', error: 'codex: disk full' }]),
  });
  const { changes, run, names } = fixture({
    fail: (args) => broken && args[0] === 'add' && !args.includes('--copy') && rejected,
  });
  await expect(run('update -p --yes --prune')).rejects.toThrow('renamed: codex: disk full');
  expect(names()).toEqual(['entry', 'obsolete']);
  broken = false;
  await run('update -p --yes --prune');
  expect(verbs(changes)).toEqual(['update', 'update', 'add', 'update!']);
  expect(names()).toEqual(['entry', 'renamed']);
});

test('prune preserves aliased, modified, pinned, untracked and unrelated skills', async () => {
  const rows = [
    { name: 'entry' },
    { name: 'renamed' },
    { name: 'my-alias', renamedFrom: 'gone' },
    { name: 'edited', status: 'modified' },
    { name: 'pinned' },
    { name: 'obsolete' },
    { name: 'handwritten', source: '', status: 'untracked' },
    { name: 'unrelated', source: 'another/repo' },
  ];
  const { changes, run, names } = fixture({ rows, refs: { pinned: 'v1' } });
  await run('update -p --yes --prune');
  expect(changes.at(-1)).toEqual(['update', '--project', '--prune', 'obsolete']);
  expect(names()).toEqual(rows.map((row) => row.name).filter((name) => name !== 'obsolete'));
});

test('a skill from another branch is audited there and still updated while pruning', async () => {
  const rows = [{ name: 'entry' }, { name: 'renamed' }, { name: 'preview' }];
  const refs = { preview: 'feature/next' };
  const { changes, origins, trials, run } = fixture({ rows, refs, outdated: ['entry', 'preview'] });
  await run('update -p --yes --prune');
  expect(origins).toEqual([source, source + '#feature%2Fnext']);
  expect(trials).toEqual([['entry'], ['preview']]);
  expect(changes).toEqual([['update', '--project', '--source', source, 'entry', 'preview', 'renamed']]);
});

test('a pinned skill deleted from its own branch never reaches the official deletion prompt', async () => {
  const rows = [{ name: 'entry' }, { name: 'renamed' }, { name: 'preview' }];
  const refs = { renamed: 'next', preview: 'next' };
  const { changes, run, names } = fixture({ rows, refs, deleted: ['renamed', 'preview'] });
  await run('update -p --prune');
  expect(changes).toEqual([['update', '--project', '--source', source, 'entry']]);
  expect(names()).toEqual(['entry', 'renamed', 'preview']);
});

test('prune skips the update when every skill was deleted', async () => {
  const { changes, run } = fixture({ rows: [{ name: 'obsolete' }] });
  await run('update -p --yes --prune');
  expect(verbs(changes)).toEqual(['update!']);
});

test('interactive prune asks, and declined replacements prevent it', async () => {
  const declined = fixture();
  await declined.run('update -p --prune', async () => false);
  // Naming only live skills keeps the official CLI from offering to delete the others.
  expect(declined.changes).toEqual([['update', '--project', '--source', source, 'entry']]);

  const questions: string[] = [];
  const mixed = fixture();
  await mixed.run('update -p --prune', async (question) => {
    questions.push(question);
    return questions.length === 1;
  });
  expect(questions).toHaveLength(2);
  expect(verbs(mixed.changes)).toEqual(['update', 'add']);
  expect(mixed.inputs).toEqual(['inherit', 'inherit']);
  expect(mixed.trials).toEqual([]);
});

test('unattended add and remove are idempotent', async () => {
  const { changes, run } = fixture({ rows: [{ name: 'unrelated', source: 'another/repo' }] });
  await run('add first -g --yes');
  await run('add first -g --yes');
  await run('remove first -g --yes');
  await run('remove first -g --yes');
  expect(verbs(changes)).toEqual(['add', 'remove']);

  const standalone = fixture({ rows: [{ name: 'renamed' }] });
  await standalone.run('remove first -g --yes');
  expect(standalone.changes).toEqual([]);
  await expect(standalone.run('remove unknown -g --yes')).rejects.toThrow('Unknown or unavailable pack');
});

test('tree hashes match Git', () => {
  const dir = join(temp, 'git');
  mkdirSync(join(dir, 'a/nested'), { recursive: true });
  writeFileSync(join(dir, 'a/nested/file'), 'content');
  writeFileSync(join(dir, 'a.txt'), 'é');
  writeFileSync(join(dir, 'run.sh'), '#!/bin/sh');
  chmodSync(join(dir, 'run.sh'), 0o755);
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('add', '.');
  const expected = git('write-tree');
  rmSync(join(dir, '.git'), { recursive: true });
  expect(treeHash(dir).toString('hex')).toBe(expected);
});

// The tests below run the real official CLI offline in a temporary home.
function home(id: string) {
  const root = join(temp, id);
  const lock: Record<string, object> = {};
  function install(name: string, extra: object = {}) {
    const dir = join(root, '.agents/skills', name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'SKILL.md'), '---\nname: ' + name + '\ndescription: Test\n---\n');
    lock[name] = {
      source,
      sourceType: 'github',
      sourceUrl: 'https://github.com/' + source + '.git',
      skillPath: 'skills/core/' + name + '/SKILL.md',
      skillFolderHash: treeHash(dir).toString('hex'),
      ...extra,
    };
    writeFileSync(join(root, '.agents/.skill-lock.json'), JSON.stringify({ version: 3, skills: lock }));
    return dir;
  }
  function run(...args: string[]) {
    const { PATH } = process.env;
    return spawnSync(process.execPath, args, {
      cwd: root,
      env: { PATH, HOME: root, USERPROFILE: root, DISABLE_TELEMETRY: '1' },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  }
  return { root, install, run };
}
const src = resolve(import.meta.dir, '../src');

test('global prune removes only copies that match the locked hash', () => {
  const { root, install, run } = home('prune');
  const clean = install('clean');
  const linked = join(root, '.claude/skills/clean');
  mkdirSync(dirname(linked), { recursive: true });
  symlinkSync(clean, linked);
  writeFileSync(join(install('edited'), 'SKILL.md'), '---\nname: edited\ndescription: Mine\n---\n');
  cpSync(install('edited-copy'), join(root, '.claude/skills/edited-copy'), { recursive: true });
  writeFileSync(join(root, '.claude/skills/edited-copy/notes.md'), 'Mine');
  install('alias', { skillName: 'original' });
  install('pinned', { ref: 'v1' });
  install('unhashed', { skillFolderHash: '' });
  const script =
    'import { skills } from ' +
    JSON.stringify(join(src, 'skills.ts')) +
    '; const api = skills(true); const { remove, keep } = await api.prunable([...api.list().originals.keys()]);' +
    'api.prune(remove); console.log("RESULT" + JSON.stringify({ remove, keep: Object.fromEntries(keep) }));';
  const { stdout, stderr, status } = run('-e', script);
  expect(status, stderr).toBe(0);
  expect(JSON.parse(stdout.split('RESULT')[1]!)).toEqual({
    remove: ['clean'],
    keep: {
      edited: 'it has local changes',
      'edited-copy': 'it has local changes',
      alias: 'it was installed under another name',
      pinned: 'it was installed from v1',
      unhashed: 'the lock file has no hash to compare it with',
    },
  });
  expect(existsSync(clean)).toBe(false);
  expect(existsSync(linked)).toBe(false);
  expect(existsSync(join(root, '.claude/skills/edited-copy/notes.md'))).toBe(true);
});

test('the command works without a terminal and reports failures through its exit code', () => {
  const { root, install, run } = home('command');
  const cli = join(src, 'cli.ts');
  const tracked = install('tracked');
  const unrelated = install('unrelated', { source: 'another/repo' });
  const handwritten = join(root, '.agents/skills/handwritten');
  mkdirSync(handwritten);
  writeFileSync(join(handwritten, 'SKILL.md'), '---\nname: handwritten\ndescription: Test\n---\n');

  const refused = run(cli, 'remove', 'all', '--yes');
  expect(refused.status).toBe(1);
  expect(refused.stderr).toContain('explicit scope');
  expect(run(cli, 'remove', 'all', '-g').status).toBe(1);
  expect(existsSync(tracked)).toBe(true);

  for (let attempt = 0; attempt < 2; attempt++) {
    const { status, stderr } = run(cli, 'remove', 'all', '-g', '--yes');
    expect(status, stderr).toBe(0);
    expect(existsSync(tracked)).toBe(false);
  }
  expect(existsSync(unrelated)).toBe(true);
  expect(existsSync(handwritten)).toBe(true);
}, 30000);
