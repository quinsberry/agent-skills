import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import * as p from '@clack/prompts';

const bumps = ['patch', 'minor', 'major'] as const;
const usage = 'Usage: bun run release [patch|minor|major|<version>] [--dry-run]';

export function nextVersion(current: string, bump: string): string {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);
  if (!match) throw Error('Unsupported current version: ' + current);
  const [major, minor, patch] = match.slice(1).map(Number) as [number, number, number];
  if (bump === 'major') return [major + 1, 0, 0].join('.');
  if (bump === 'minor') return [major, minor + 1, 0].join('.');
  if (bump === 'patch') return [major, minor, patch + 1].join('.');
  if (!/^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/.test(bump)) throw Error(usage);
  if (Bun.semver.order(bump, current) <= 0) throw Error(bump + ' is not newer than ' + current);
  return bump;
}

const root = resolve(import.meta.dir, '..');
function run(command: string, args: string[], cwd = root) {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}
function read(command: string, args: string[]) {
  return execFileSync(command, args, { cwd: root, encoding: 'utf8' }).trim();
}

async function release(args: string[]) {
  const dryRun = args.includes('--dry-run');
  const [requested, ...extra] = args.filter((arg) => arg !== '--dry-run');
  if (extra.length) throw Error(usage);
  const manifest = join(root, 'package.json');
  const original = readFileSync(manifest, 'utf8');
  const { name, version: current }: { name: string; version: string } = JSON.parse(original);
  const bump =
    requested ??
    (await p.select({
      message: 'Which version comes after ' + current + '?',
      options: bumps.map((value) => ({ value, label: value, hint: nextVersion(current, value) })),
    }));
  if (p.isCancel(bump)) return;
  const version = nextVersion(current, bump);
  const tag = 'installer-v' + version;

  if (read('git', ['branch', '--show-current']) !== 'main') throw Error('Release from main');
  if (read('git', ['status', '--porcelain'])) throw Error('Commit or stash your changes first');
  run('git', ['fetch', '--quiet', '--tags', 'origin', 'main']);
  if (read('git', ['rev-list', 'HEAD..origin/main']))
    throw Error('origin/main has commits you do not have. Pull first');
  if (read('git', ['tag', '--list', tag])) throw Error('Tag ' + tag + ' already exists');
  const published: string[] = [
    JSON.parse(read('bun', ['pm', 'view', name, 'versions', '--json'])),
  ].flat();
  if (published.includes(version)) throw Error(version + ' is already on npm');
  if (!dryRun) {
    try {
      p.log.info('Publishing as ' + read('bun', ['pm', 'whoami']));
    } catch {
      throw Error('Run npm login first');
    }
  }
  run('bun', ['install', '--frozen-lockfile']);
  run('bun', ['run', 'check']);

  const dir = mkdtempSync(join(tmpdir(), 'installer-release-'));
  // Without a handler, Ctrl+C in a child command would skip the cleanup below.
  process.on('SIGINT', () => {});
  let done = false;
  try {
    writeFileSync(manifest, original.replace(`"version": "${current}"`, `"version": "${version}"`));
    run('bun', ['pm', 'pack', '--destination', dir]);
    const tarball = join(
      dir,
      readdirSync(dir).find((file) => file.endsWith('.tgz'))!,
    );
    // Install the exact archive that will be published, with npm because users run it through npx.
    run('npm', ['install', '--prefix', dir, '--no-audit', '--no-fund', tarball], dir);
    run(join(dir, 'node_modules/.bin/agent-skills'), ['--help'], dir);
    if (dryRun) return p.log.success('Dry run passed for ' + version + '. Nothing was published');

    const commits = read('git', ['log', '--oneline', 'origin/main..HEAD']);
    if (commits) p.note(commits, 'Unpushed commits that will be pushed too');
    const approved = await p.confirm({
      message: 'Publish ' + name + '@' + version + ' to npm and push main? npm versions are permanent.',
      initialValue: false,
    });
    if (approved !== true) return p.log.info('Nothing was published');
    run('bun', ['publish', tarball]);
    done = true;
  } finally {
    if (!done) writeFileSync(manifest, original);
    rmSync(dir, { recursive: true, force: true });
  }

  try {
    run('git', ['commit', '--quiet', '-m', 'chore(installer): release ' + version, '--', manifest]);
    run('git', ['tag', '-a', tag, '-m', name + ' ' + version]);
    run('git', ['push', '--atomic', 'origin', 'main', tag]);
  } catch {
    throw Error(
      version +
        ' is on npm, but git is unfinished. Commit package.json, tag it ' +
        tag +
        ' and push both',
    );
  }
  p.log.success('Released ' + name + '@' + version);
}

if (import.meta.main) {
  try {
    await release(process.argv.slice(2));
  } catch (error) {
    p.log.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
