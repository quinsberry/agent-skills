import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listSkills } from 'skills';
import { source, validName } from './packs';
import { keepReason } from './prune';

export type Action = 'list' | 'add' | 'remove' | 'update';
export type Flags = { yes?: boolean; agents?: string[]; bypassAudit?: boolean; ownSource?: boolean };
type Report = {
  name?: string;
  status: string;
  error?: string;
  reason?: string;
  security?: { flagged?: boolean } | null;
};
function isReport(value: unknown): value is Report {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    typeof value.status === 'string' &&
    (!('name' in value) || typeof value.name === 'string')
  );
}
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

export function skills(global: boolean, execute = execFileSync, inspect = listSkills) {
  const scope = global ? '--global' : '--project';
  function run(
    action: Action,
    args: string[],
    capture = false,
    input: 'inherit' | 'ignore' = 'inherit',
  ) {
    return execute(process.execPath, [cli, action, scope, ...args], {
      encoding: 'utf8',
      stdio: capture ? ['ignore', 'pipe', 'inherit'] : [input, 'inherit', 'inherit'],
    });
  }
  // The CLI prints its JSON report even when it exits with an error.
  function report(args: string[], cwd?: string) {
    let output: string;
    try {
      output = execute(process.execPath, [cli, ...args], {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'inherit'],
      });
    } catch (error) {
      if (!(error instanceof Error && 'stdout' in error && error.stdout)) throw error;
      output = String(error.stdout);
    }
    const rows: unknown = JSON.parse(output);
    if (!Array.isArray(rows) || !rows.every(isReport)) throw Error('Invalid skills report');
    const failed = rows.filter((row) => row.status === 'failed');
    if (failed.length)
      throw Error(
        failed.map((row) => (row.name ?? args[0]) + ': ' + (row.error ?? 'failed')).join('\n'),
      );
    return rows;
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
  function change(action: Exclude<Action, 'list'>, names: string[], flags: Flags = {}) {
    const valid = action === 'add' ? validName : (name: string) => /^[a-z0-9_][a-z0-9._-]*$/.test(name);
    if (!names.length || !names.every(valid)) throw Error('Expected explicit skill names');
    const { originals, other } = list();
    const conflicts = names.filter((name) => other.has(name));
    if (conflicts.length)
      throw Error('Already installed from another source or untracked: ' + conflicts.join(', '));
    const changed = names.filter((name) => originals.has(name) !== (action !== 'add'));
    if (changed.length) throw Error('Installation changed, try again: ' + changed.join(', '));
    const input = flags.yes ? 'ignore' : 'inherit';
    const bypass = flags.bypassAudit ? ['--bypass-audit'] : [];
    if (action === 'add') {
      const agents = flags.agents?.length ? ['--agent', ...flags.agents] : [];
      const args = [source, ...agents, ...bypass];
      // Only the JSON mode exits with an error when some agents fail.
      if (flags.yes) report([action, scope, ...args, '--yes', '--json', '--skill', ...names]);
      else run(action, [...args, '--skill', ...names]);
    } else if (action === 'remove') run(action, [...names, '--agent', '*', '--yes'], false, input);
    // The CLI takes --yes as consent to security findings, so updates only lose their input.
    // Without --source, the CLI also offers to delete unnamed skills, even ones with local changes.
    else
      run(action, [...bypass, ...(flags.ownSource ? ['--source', source] : []), ...names], false, input);
    if (action !== 'update') {
      const after = list().originals;
      const failed = names.filter((name) => after.has(name) !== (action === 'add'));
      if (failed.length) throw Error('Cancelled or incomplete ' + action + ': ' + failed.join(', '));
    }
  }
  const inventory = () => inspect({ scope: global ? 'global' : 'project' });
  /** Branches or tags of skills that don't follow the default branch. */
  async function refs() {
    const { skills: found } = await inventory();
    return new Map(found.flatMap(({ name, lock }) => (lock?.ref ? [[name, lock.ref] as const] : [])));
  }
  /** Skills pinned to a branch or tag, split by whether they still exist there. */
  async function pinned() {
    const { originals } = list();
    const names = [...(await refs()).keys()].filter((name) => originals.has(name));
    const deleted = !names.length
      ? []
      : report(['check', scope, '--json', ...names])
          .filter((row) => row.status === 'skipped' && row.reason === 'Deleted upstream')
          .map((row) => row.name);
    return {
      live: names.filter((name) => !deleted.includes(name)),
      deleted: names.filter((name) => deleted.includes(name)),
    };
  }
  /** Stops on any finding for the skills an unattended run would download. */
  async function audit(installed: string[], additions: string[]) {
    const { originals } = list();
    const outdated = !installed.length
      ? []
      : report(['check', scope, '--json', ...installed])
          .filter((row) => row.status === 'outdated' || row.status === 'missing')
          .map((row) => row.name ?? '');
    if (outdated.some((name) => !originals.has(name))) throw Error('Installation changed, try again');
    const pins = outdated.length ? await refs() : new Map<string, string>();
    const origins = new Map<string, Set<string>>();
    function plan(name: string, ref?: string) {
      const origin = ref ? source + '#' + encodeURIComponent(ref) : source;
      origins.set(origin, (origins.get(origin) ?? new Set()).add(name));
    }
    outdated.forEach((name) => plan(originals.get(name)!, pins.get(name)));
    additions.forEach((name) => plan(name));
    for (const [origin, names] of origins) trial(origin, [...names]);
  }
  function trial(origin: string, names: string[]) {
    console.log('Checking security audits in a temporary folder: ' + names.join(', '));
    // Only add --json reports findings without a prompt, and only after it installs.
    const dir = mkdtempSync(join(tmpdir(), 'agent-skills-audit-'));
    try {
      const target = ['--project', '--agent', 'universal', '--copy'];
      const output = ['--json', '--yes', '--no-telemetry'];
      const rows = report(['add', origin, ...target, ...output, '--skill', ...names], dir);
      const checked = new Set(rows.filter((row) => row.status === 'installed').map((row) => row.name));
      const unchecked = names.filter((name) => !checked.has(name));
      if (unchecked.length)
        throw Error('Could not check security audits, nothing changed: ' + unchecked.join(', '));
      const flagged = rows.filter((row) => row.security?.flagged).map((row) => row.name);
      if (flagged.length)
        throw Error(
          'Security findings, nothing changed: ' +
            flagged.join(', ') +
            '. Review them above. To install anyway, add --bypass-audit.',
        );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  /** Splits skills deleted upstream into ones safe to remove and ones to keep, with reasons. */
  async function prunable(names: string[]) {
    const { skills: found, lockFiles } = await inventory();
    const keep = new Map<string, string>();
    for (const name of names) {
      const skill = found.find((item) => item.name === name);
      const reason = keepReason(skill, global ? lockFiles.global : undefined);
      if (reason) keep.set(name, reason);
    }
    return { remove: names.filter((name) => !keep.has(name)), keep };
  }
  /** Returns the skills the official CLI refused to prune. It prints the reasons. */
  function prune(names: string[]) {
    if (global) {
      change('remove', names, { yes: true });
      return [];
    }
    run('update', ['--prune', ...names], false, 'ignore');
    const { originals } = list();
    return names.filter((name) => originals.has(name));
  }
  return { list, change, pinned, audit, prunable, prune };
}
