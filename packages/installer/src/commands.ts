import * as p from '@clack/prompts';
import { detected, fetchCatalog, removable, type Pack } from './packs';
import { skills, type Action } from './skills';

const help = `agent-skills [add|remove [<pack> ...|all] | update | list] [-g|--global|-p|--project]
Run without arguments for the menu. Use remove for individual skills.
All refers to today's packs on add and every skill from this source on remove.`;

type RemovalMode = 'packs' | 'skills' | 'all';

function parseAction(raw: string | undefined): Action | undefined {
  if (raw === undefined || raw === 'list' || raw === 'add' || raw === 'remove' || raw === 'update')
    return raw;
  throw Error(help);
}

async function ask<T extends string | boolean | string[]>(prompt: Promise<T | symbol>): Promise<T> {
  const answer = await prompt;
  if (typeof answer === 'symbol') process.exit(0);
  return answer;
}

async function confirmChange(question: string) {
  if (!process.stdin.isTTY) throw Error('Run in an interactive terminal to confirm changes.');
  return ask<boolean>(p.confirm({ message: question, initialValue: false }));
}

export async function main(
  args: string[],
  connect = skills,
  load = fetchCatalog,
  confirm = confirmChange,
) {
  if (args.includes('--help') || args.includes('-h')) return console.log(help);
  const global = args.includes('-g') || args.includes('--global');
  const project = args.includes('-p') || args.includes('--project');
  const positionals = args.filter((a) => !['-g', '--global', '-p', '--project'].includes(a));
  let action = parseAction(positionals[0]);
  let ids = positionals.slice(1);
  if ((global && project) || (ids.length && action !== 'add' && action !== 'remove')) throw Error(help);

  const isGlobal =
    global ||
    (!project &&
      process.stdin.isTTY &&
      (await ask<boolean>(
        p.select({
          message: 'Which installation do you want to manage?',
          options: [
            { value: false, label: 'Current project' },
            { value: true, label: 'Global' },
          ],
        }),
      )));
  const api = connect(Boolean(isGlobal));
  const { originals } = api.list();
  // Graph edges use catalog names. CLI operations target installed names, including aliases.
  const installed = new Set(originals.values());
  const names = [...originals.keys()].sort();
  const scope = isGlobal ? 'global' : 'project';

  async function apply(operation: 'add' | 'remove', items: string[]) {
    if (!items.length) return p.log.info('No changes needed.');
    p.note(items.join(', '), operation + ' · ' + scope + ' · ' + items.length + ' skills');
    const aliases = [...originals].filter(
      ([alias, original]) => alias !== original && items.includes(original),
    );
    const question =
      operation === 'remove'
        ? 'Remove these skills from all agents in this scope?'
        : aliases.length
          ? 'Dependencies require their original paths. Install alongside ' +
            aliases.map(([alias]) => alias).join(', ') +
            '?'
          : 'Add these skills?';
    if (await confirm(question)) api.change(operation, items);
  }

  if (action === 'remove' && ids.length === 1 && ids[0] === 'all') return apply('remove', names);
  if (!names.length && action && action !== 'add')
    return console.log('No skills installed from this repository.');
  const db = await load();
  const current = detected(db, installed);
  function missingSkills(roots: string[]) {
    const resolved = db.resolve(roots);
    // Entry skills may be renamed. Dependencies are read by their literal sibling paths.
    const dependencies = new Set(resolved.flatMap((name) => db.edges.get(name) ?? []));
    return resolved.filter((name) =>
      dependencies.has(name) ? originals.get(name) !== name : !installed.has(name),
    );
  }
  const missing = (packs: Pack[]) => missingSkills(packs.flatMap((pack) => pack.skills));
  const summary = current
    .map((pack) => pack.name + (missing([pack]).length ? ' (partial)' : ''))
    .join(', ');
  if (names.length)
    console.log(scope + ' · ' + names.length + ' skills · ' + (summary || 'Individual skills'));
  if (!action)
    action = !names.length
      ? 'add'
      : await ask<Action>(
          p.select({
            message: 'What would you like to do?',
            options: [
              { value: 'add', label: 'Add packs' },
              { value: 'update', label: 'Update installed skills' },
              { value: 'remove', label: 'Remove packs or skills' },
              { value: 'list', label: 'List installed skills' },
            ],
          }),
        );
  if (action === 'list') return console.log(names.join('\n'));
  if (action === 'update') {
    api.change('update', names);
    const roots = [
      ...[...installed].filter((name) => db.edges.has(name)),
      ...current.flatMap((pack) => pack.skills),
    ];
    const additions = missingSkills(roots);
    if (additions.length) await apply('add', additions);
    return;
  }
  if (action === 'remove' && !ids.length) {
    const mode = await ask<RemovalMode>(
      p.select({
        message: 'What do you want to remove?',
        options: [
          ...(current.length ? [{ value: 'packs' as const, label: 'Select packs' }] : []),
          { value: 'skills', label: 'Individual skills' },
          { value: 'all', label: 'All skills and packs from quinsberry/agent-skills' },
        ],
      }),
    );
    if (mode === 'all') return apply('remove', names);
    if (mode === 'skills') {
      const chosen = await ask<string[]>(
        p.multiselect({
          message: 'Select skills to remove. Removing dependencies can break workflows.',
          options: names.map((value) => ({ value, label: value })),
        }),
      );
      return apply('remove', chosen);
    }
  }
  const adding = action === 'add';
  const available = adding ? db.packs : current;
  if (!ids.length) {
    const options = available.map((pack) => ({
      value: pack.id,
      label: pack.name,
      hint: adding
        ? missing([pack]).length
          ? '+' + missing([pack]).length + ' skills · ' + pack.description
          : 'Installed'
        : pack.description,
    }));
    if (adding)
      options.unshift({ value: 'all', label: 'All', hint: '+' + missing(available).length + ' skills' });
    ids = await ask<string[]>(p.multiselect({ message: 'Select packs to ' + action, options }));
  }
  if (
    ids.some((id) => id !== 'all' && !available.some((pack) => pack.id === id)) ||
    (!adding && ids.includes('all'))
  )
    throw Error('Unknown or unavailable pack. Run without arguments for options.');
  const selected = available.filter((pack) => ids.includes('all') || ids.includes(pack.id));
  if (adding) return apply('add', missing(selected));
  const items = removable(db, installed, selected);
  const retained = db
    .resolve(selected.flatMap((pack) => pack.skills))
    .filter((n) => installed.has(n) && !items.includes(n));
  if (retained.length) p.log.info('Keeping shared skills: ' + retained.join(', '));
  p.log.warn('This includes any listed skills you installed separately.');
  return apply(
    'remove',
    names.filter((name) => items.includes(originals.get(name)!)),
  );
}
