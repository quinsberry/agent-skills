import { parseArgs } from 'node:util';
import { getSupportedAgents } from 'skills';
import type { Action } from './skills';

export const help = `agent-skills [add|remove [<pack> ...|all] | update | list] [-g|--global|-p|--project]
Run without arguments for the menu. Use remove for individual skills.
All refers to today's packs on add and every skill from this source on remove.

Options:
  -y, --yes            add, update, remove: never prompt. Needs -g or -p, plus packs or all
                       for add and remove. Stops on security findings
  -a, --agent <names>  add, update: agents for newly installed skills. Put packs first
  --prune              update: remove unmodified skills deleted from the repository
  --bypass-audit       add, update: install without security audit checks`;

type Flag = 'yes' | 'agent' | 'prune' | 'bypass-audit';
const allowed: Record<Flag, Action[]> = {
  yes: ['add', 'update', 'remove'],
  agent: ['add', 'update'],
  prune: ['update'],
  'bypass-audit': ['add', 'update'],
};

function parseAction(raw: string | undefined): Action | undefined {
  if (raw === undefined || raw === 'list' || raw === 'add' || raw === 'remove' || raw === 'update')
    return raw;
  throw Error(help);
}

export function parseOptions(args: string[]) {
  const { values, tokens } = parseArgs({
    args,
    allowPositionals: true,
    tokens: true,
    options: {
      global: { type: 'boolean', short: 'g' },
      project: { type: 'boolean', short: 'p' },
      yes: { type: 'boolean', short: 'y' },
      agent: { type: 'string', short: 'a', multiple: true },
      prune: { type: 'boolean' },
      'bypass-audit': { type: 'boolean' },
    },
  });
  // Like the official CLI, --agent takes every name up to the next flag.
  const agents: string[] = [];
  const positionals: string[] = [];
  let afterAgent = false;
  for (const token of tokens) {
    if (token.kind === 'positional') (afterAgent ? agents : positionals).push(token.value);
    else {
      afterAgent = token.kind === 'option' && token.name === 'agent' && !token.inlineValue;
      if (token.kind === 'option' && token.name === 'agent' && token.value) agents.push(token.value);
    }
  }
  const { global = false, project = false, yes = false, prune = false } = values;
  const action = parseAction(positionals[0]);
  const ids = positionals.slice(1);
  if ((global && project) || (ids.length && action !== 'add' && action !== 'remove')) throw Error(help);

  for (const [flag, actions] of Object.entries(allowed)) {
    if (values[flag as Flag] !== undefined && !(action && actions.includes(action)))
      throw Error('--' + flag + ' only works with: ' + actions.join(', '));
  }
  if (values.agent) {
    const known = new Set(['*', ...getSupportedAgents().map((agent) => agent.id)]);
    const unknown = agents.filter((agent) => !known.has(agent));
    if (unknown.length)
      throw Error(
        'Unknown agent: ' +
          unknown.join(', ') +
          (action === 'add' ? '. Put pack names before --agent.' : ''),
      );
    const projectOnly = getSupportedAgents().filter((agent) => !agent.globalSkillsDir);
    const unsupported = projectOnly
      .filter((agent) => agents.includes(agent.id))
      .map((agent) => agent.id);
    if (global && unsupported.length)
      throw Error('No global skills support, use --project: ' + unsupported.join(', '));
    if (!agents.length) throw Error('--agent needs at least one name');
  }
  if (yes && !global && !project) throw Error('--yes needs an explicit scope: --global or --project');
  if (yes && action !== 'update' && !ids.length)
    throw Error('--yes needs pack names or all, for example: ' + action + ' all --yes');
  return {
    action,
    ids,
    global,
    project,
    yes,
    prune,
    agents,
    bypassAudit: values['bypass-audit'] ?? false,
  };
}
