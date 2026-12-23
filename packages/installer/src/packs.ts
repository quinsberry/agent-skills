import { unzipSync, strFromU8 } from 'fflate';
import { parse } from 'yaml';

export const source = 'quinsberry/agent-skills';
export type Pack = { id: string; name: string; description: string; skills: [string, ...string[]] };
export const validName = (name: unknown): name is string =>
  typeof name === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(name);

function isPack(value: unknown): value is Pack {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    validName(value.id) &&
    'name' in value &&
    typeof value.name === 'string' &&
    'description' in value &&
    typeof value.description === 'string' &&
    'skills' in value &&
    Array.isArray(value.skills) &&
    value.skills.length > 0 &&
    value.skills.every(validName)
  );
}

export function catalog(config: string, files: [string, string][]) {
  const edges = new Map<string, string[]>();
  const documents = new Map<string, { path: string; text: string }>();
  for (const [path, text] of files) {
    const name = path.split('/').at(-2);

    if (!validName(name) || edges.has(name)) throw Error('Invalid or duplicate skill: ' + path);
    documents.set(name, { path, text });
    const needs = text.split(/^## Needs[ \t]*\r?$/m)[1]?.split(/^##? /m)[0] ?? '';
    edges.set(
      name,
      Array.from(needs.matchAll(/\x60([a-z0-9-]+)\x60/g), (m) => m[0].slice(1, -1)),
    );
  }

  // The local check visits every skill. Runtime resolution can skip unrelated standalone skills.
  function validate(name: string) {
    const doc = documents.get(name);
    if (!doc) return;
    if (!/^skills\/(?:[^/]+\/){1,3}SKILL\.md$/.test(doc.path))
      throw Error('Outside skills CLI discovery depth: ' + doc.path);
    const header = /^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?$/m.exec(doc.text);
    if (!header || header.index !== 0) throw Error('Missing frontmatter: ' + doc.path);
    const meta: unknown = parse(header[1]!);
    if (!meta || typeof meta !== 'object' || !('name' in meta) || meta.name !== name)
      throw Error(doc.path + ': expected frontmatter name ' + name);
    documents.delete(name);
  }

  function resolve(roots: string[]) {
    const result = new Set<string>();
    const visiting = new Set<string>();
    function visit(name: string) {
      if (result.has(name)) return;
      if (visiting.has(name)) throw Error('Circular dependency: ' + [...visiting, name].join(' -> '));
      const deps = edges.get(name);
      if (!deps) throw Error('Unknown skill: ' + [...visiting, name].join(' -> '));
      validate(name);
      visiting.add(name);
      deps.forEach(visit);
      visiting.delete(name);
      result.add(name);
    }
    roots.forEach(visit);
    return [...result].sort();
  }

  const configData: unknown = parse(config);
  if (
    !configData ||
    typeof configData !== 'object' ||
    !('packs' in configData) ||
    !Array.isArray(configData.packs) ||
    !configData.packs.length
  )
    throw Error('No packs defined');
  const packs: Pack[] = [];
  const ids = new Set(['all']);
  for (const pack of configData.packs) {
    if (!isPack(pack) || ids.has(pack.id)) throw Error('Invalid or duplicate pack');
    packs.push(pack);
    ids.add(pack.id);
    resolve(pack.skills);
  }
  return { packs, resolve, edges };
}

export type Catalog = ReturnType<typeof catalog>;

export async function fetchCatalog() {
  const response = await fetch('https://codeload.github.com/' + source + '/zip/refs/heads/main', {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Error('Cannot fetch packs: ' + response.status);
  const archive = unzipSync(new Uint8Array(await response.arrayBuffer()), {
    filter: (file) => /^[^/]+\/(packs\.yaml|skills\/.+\/SKILL\.md)$/.test(file.name),
  });
  const skills: [string, string][] = [];
  let config = '';
  for (const [path, data] of Object.entries(archive)) {
    if (path.endsWith('/packs.yaml')) config = strFromU8(data);
    else skills.push([path.slice(path.indexOf('/') + 1), strFromU8(data)]);
  }
  if (!config) throw Error('Missing packs.yaml on ' + source + '/main');
  return catalog(config, skills);
}

export function detected({ packs }: Catalog, installed: Set<string>) {
  return packs.filter((pack) => installed.has(pack.skills[0]));
}

export function removable(db: Catalog, installed: Set<string>, selected: Pack[]) {
  const candidates = new Set(db.resolve(selected.flatMap((p) => p.skills)));
  // Retain dependencies of every surviving skill, including standalone workflows.
  const surviving = [...installed].filter((name) => db.edges.has(name) && !candidates.has(name));
  surviving.push(
    ...detected(db, installed)
      .filter((pack) => !selected.includes(pack))
      .flatMap((pack) => pack.skills),
  );
  const keep = new Set(db.resolve(surviving));
  return [...candidates].filter((name) => installed.has(name) && !keep.has(name));
}
