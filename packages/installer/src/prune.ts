import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, join } from 'node:path';
import { getSupportedAgents, type InstalledSkillInfo } from 'skills';

function gitObject(type: 'blob' | 'tree', content: Buffer) {
  return createHash('sha1')
    .update(type + ' ' + content.length + '\0')
    .update(content)
    .digest();
}

/** The hash Git gives a folder. The official CLI locks global GitHub skills with it. */
export function treeHash(dir: string): Buffer {
  const entries = readdirSync(dir).map((name) => {
    const path = join(dir, name);
    const stats = lstatSync(path);
    if (stats.isDirectory()) return { key: name + '/', name, mode: '40000', hash: treeHash(path) };
    if (!stats.isFile()) throw Error('Not a regular file: ' + path);
    const mode = stats.mode & 0o111 ? '100755' : '100644';
    return { key: name, name, mode, hash: gitObject('blob', readFileSync(path)) };
  });
  entries.sort((a, b) => Buffer.compare(Buffer.from(a.key), Buffer.from(b.key)));
  return gitObject(
    'tree',
    Buffer.concat(
      entries.flatMap(({ mode, name, hash }) => [Buffer.from(mode + ' ' + name + '\0'), hash]),
    ),
  );
}

function lockedHash(lockFile: string, name: string): string | undefined {
  const lock = JSON.parse(readFileSync(lockFile, 'utf8'));
  const hash: unknown = Object.hasOwn(lock.skills, name) ? lock.skills[name].skillFolderHash : undefined;
  return typeof hash === 'string' && /^[0-9a-f]{40}$/.test(hash) ? hash : undefined;
}

/**
 * Why a skill deleted upstream must stay, if it must. The official CLI verifies project skills
 * itself while pruning but refuses global ones, so global copies are compared here.
 */
export function keepReason(skill: InstalledSkillInfo | undefined, globalLock?: string) {
  if (!skill) return 'it is missing from the inventory';
  if (skill.renamedFrom) return 'it was installed under another name';
  if (skill.lock?.ref) return 'it was installed from ' + skill.lock.ref;
  if (skill.status !== 'tracked')
    return skill.status === 'modified' ? 'it has local changes' : 'untracked';
  if (!globalLock) return undefined;
  try {
    const expected = lockedHash(globalLock, skill.name);
    if (!expected) return 'the lock file has no hash to compare it with';
    // Removal covers every agent, including ones the inventory does not detect.
    const paths = getSupportedAgents().flatMap(({ globalSkillsDir }) =>
      globalSkillsDir ? [join(globalSkillsDir, basename(skill.path))] : [],
    );
    const copies = [skill.path, ...paths].filter((path) => lstatSync(path, { throwIfNoEntry: false }));
    const folders = new Set(copies.map((path) => realpathSync(path)));
    for (const folder of folders)
      if (treeHash(folder).toString('hex') !== expected) return 'it has local changes';
  } catch {
    return 'its files cannot be verified';
  }
  return undefined;
}
