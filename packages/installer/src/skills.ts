import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { source, validName } from './packs';

export type Action = 'list' | 'add' | 'remove' | 'update';
type Row = {
  renamedFrom?: string | null;
  name: string;
  source: string | null;
  status: 'tracked' | 'modified' | 'untracked' | 'missing';
};
function isRow(value: unknown): value is Row {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'source' in value &&
    (value.source === null || typeof value.source === 'string') &&
    (!('renamedFrom' in value) || value.renamedFrom === null || typeof value.renamedFrom === 'string') &&
    'status' in value &&
    (value.status === 'tracked' ||
      value.status === 'modified' ||
      value.status === 'untracked' ||
      value.status === 'missing')
  );
}
const cli = fileURLToPath(import.meta.resolve('skills/bin/cli.mjs'));

export function skills(global: boolean, execute = execFileSync) {
  const scope = global ? '--global' : '--project';
  function run(action: Action, args: string[], capture = false) {
    return execute(process.execPath, [cli, action, scope, ...args], {
      encoding: 'utf8',
      stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    });
  }
  function list() {
    const rows: unknown = JSON.parse(run('list', ['--json'], true));
    if (!Array.isArray(rows) || !rows.every(isRow)) throw Error('Invalid skills inventory');
    const ours = rows.filter((row) => row.source === source && row.status !== 'missing');
    return {
      originals: new Map(ours.map((row) => [row.name, row.renamedFrom ?? row.name])),
      other: new Set(rows.filter((row) => row.source !== source).map((row) => row.name)),
    };
  }
  function change(action: Exclude<Action, 'list'>, names: string[]) {
    const valid = action === 'add' ? validName : (name: string) => /^[a-z0-9_][a-z0-9._-]*$/.test(name);
    if (!names.length || !names.every(valid)) throw Error('Expected explicit skill names');
    const { originals, other } = list();
    const conflicts = names.filter((name) => other.has(name));
    if (conflicts.length)
      throw Error('Already installed from another source or untracked: ' + conflicts.join(', '));
    const changed = names.filter((name) => originals.has(name) !== (action !== 'add'));
    if (changed.length) throw Error('Installation changed, try again: ' + changed.join(', '));
    if (action === 'add') run(action, [source, '--skill', ...names]);
    else if (action === 'remove') run(action, [...names, '--agent', '*', '--yes']);
    else run(action, names);
    if (action !== 'update') {
      const after = list().originals;
      const failed = names.filter((name) => after.has(name) !== (action === 'add'));
      if (failed.length) throw Error('Cancelled or incomplete ' + action + ': ' + failed.join(', '));
    }
  }
  return { list, change };
}
