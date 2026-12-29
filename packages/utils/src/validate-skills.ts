import { skillNeeds } from './skill-needs';
import fs from 'node:fs';
import path from 'node:path';

type Fields = Record<string, unknown>;
const mapping = (v: unknown): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v);
const present = (v: unknown): v is string => typeof v === 'string' && !!v.trim();
const extensions = ['disable-model-invocation', 'user-invocable'];
const fields = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
  ...extensions,
]);

function yaml(source: string): Fields {
  const value: unknown = Bun.YAML.parse(source);
  if (!mapping(value)) throw Error('Expected a YAML mapping');
  return value;
}

function checkSkill(
  file: string,
  header: string,
  layer: string,
  report: (file: string, message: string) => void,
) {
  const meta = yaml(header);
  for (const key of Object.keys(meta)) {
    if (!fields.has(key)) report(file, 'Unknown frontmatter field ' + key);
    if (extensions.includes(key) && typeof meta[key] !== 'boolean')
      report(file, key + ' must be boolean');
  }
  if (!present(meta.name) || meta.name.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.name))
    report(file, 'Expected a kebab-case name of 1–64 characters');
  for (const [key, max] of [
    ['description', 1024],
    ['compatibility', 500],
  ] as const) {
    const value = meta[key];
    if (key in meta || key === 'description') {
      if (!present(value) || Array.from(value).length > max)
        report(file, key + ' must be a nonblank string of at most ' + max + ' characters');
    }
  }
  for (const key of ['license', 'allowed-tools']) {
    if (key in meta && !present(meta[key])) report(file, key + ' must be a nonblank string');
  }
  if (
    'metadata' in meta &&
    (!mapping(meta.metadata) || !Object.values(meta.metadata).every((v) => typeof v === 'string'))
  )
    report(file, 'metadata must map strings to strings');

  const internal = layer === 'internal';
  const explicit = meta['disable-model-invocation'] === true;
  if ((internal || layer === 'core') && !explicit)
    report(file, 'Expected disable-model-invocation: true');
  if ((meta['user-invocable'] === false) !== internal)
    report(file, 'Only internal skills must set user-invocable: false');

  const config = path.join(path.dirname(file), 'agents/openai.yaml');
  let codex: Fields;
  try {
    codex = yaml(fs.readFileSync(config, 'utf8'));
  } catch (error) {
    report(config, String(error));
    return;
  }
  const ui = mapping(codex.interface) ? codex.interface : {};
  for (const key of ['display_name', 'short_description'])
    if (!present(ui[key])) report(config, 'Missing interface.' + key);
  if (internal) {
    if ('default_prompt' in ui) report(config, 'Remove default_prompt for internal skills');
    if (ui.short_description !== "Read by other skills. Don't start it by hand")
      report(config, 'Expected the internal skill short_description from AGENTS.md');
  } else if (!present(ui.default_prompt)) report(config, 'Missing interface.default_prompt');
  if ('policy' in codex && !mapping(codex.policy)) report(config, 'Expected a policy mapping');
  const policy = mapping(codex.policy) ? codex.policy : {};
  const implicit = 'allow_implicit_invocation' in policy ? policy.allow_implicit_invocation : true;
  if (implicit !== !explicit)
    report(config, 'Expected policy.allow_implicit_invocation: ' + !explicit + ' to match SKILL.md');
}

export function validate(root: string) {
  const errors: string[] = [],
    warnings: string[] = [];
  const report = (file: string, message: string) =>
    errors.push(path.relative(root, file) + ': ' + message);
  const headings = new Map<string, Set<string>>();
  const links: { file: string; href: string }[] = [];
  const skills = new Map<string, { file: string; layer: string; needs: string[] }>();
  const mentions = new Map<string, Set<string>>();
  let count = 0;
  for (const relative of fs.readdirSync(root, { recursive: true, encoding: 'utf8' }).sort()) {
    if (!/\.md$/i.test(relative)) continue;
    const file = path.join(root, relative);
    let source = fs.readFileSync(file, 'utf8');
    if (path.basename(file) === 'SKILL.md') {
      count++;
      const name = path.basename(path.dirname(file));
      if (skills.has(name)) report(file, 'Duplicate skill name ' + name);
      skills.set(name, { file, layer: relative.split(path.sep)[0]!, needs: skillNeeds(source) });
      if (source.replace(/\n$/, '').split('\n').length >= 500)
        warnings.push(relative + ': 500 lines or more, consider moving details into references');
      const header = /^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?$/m.exec(source);
      if (!header || header.index !== 0) report(file, 'Missing YAML frontmatter');
      else {
        source = source.slice(header[0].length);
        try {
          checkSkill(file, header[1]!, relative.split(path.sep)[0]!, report);
        } catch (error) {
          report(file, String(error));
        }
      }
    }
    const ids = new Set<string>();
    headings.set(file, ids);
    Bun.markdown.render(source, {
      codespan(text) {
        const name = text.replace(/^[/$]/, '');
        if (!mentions.has(file)) mentions.set(file, new Set());
        mentions.get(file)!.add(name);
        return text;
      },
      heading(text) {
        const slug = text
          .trim()
          .toLowerCase()
          .replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '')
          .replaceAll(' ', '-');
        let id = slug;
        for (let i = 1; ids.has(id); i++) id = slug + '-' + i;
        ids.add(id);
        return text;
      },
      link(text, { href }) {
        links.push({ file, href });
        return text;
      },
      image(text, { src }) {
        links.push({ file, href: src });
        return text;
      },
    });
  }
  const allowed: Record<string, string[]> = {
    internal: [],
    core: ['internal'],
    workflows: ['internal', 'core'],
  };
  for (const { file, layer, needs } of skills.values()) {
    for (const name of needs) {
      const target = skills.get(name);
      if (!target) report(file, 'Unknown dependency ' + name);
      else if (!allowed[layer]?.includes(target.layer))
        report(file, `${layer} cannot depend on ${name} (${target.layer})`);
    }
  }
  for (const [file, names] of mentions) {
    let dir = path.dirname(file);
    while (dir !== root && dir !== path.dirname(dir)) {
      const owner = skills.get(path.basename(dir));
      if (owner && path.dirname(owner.file) === dir) {
        for (const name of names) {
          if (skills.has(name) && skills.get(name) !== owner && !owner.needs.includes(name))
            warnings.push(path.relative(root, file) + ': Undeclared skill reference ' + name);
        }
        break;
      }
      dir = path.dirname(dir);
    }
  }
  for (const { file, href } of links) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
    try {
      const hash = href.indexOf('#');
      const fragment = hash < 0 ? '' : href.slice(hash + 1);
      const name = decodeURIComponent(href.split(/[?#]/, 1)[0]!);
      const target = name ? path.resolve(path.dirname(file), name) : file;
      if (!fs.existsSync(target)) report(file, 'Missing link target ' + href);
      else if (
        fragment &&
        headings.has(target) &&
        !headings.get(target)!.has(decodeURIComponent(fragment))
      )
        report(file, 'Missing heading ' + href);
    } catch {
      report(file, 'Invalid link ' + href);
    }
  }
  if (!count) errors.push('No SKILL.md files found');
  return { count, errors, warnings };
}

if (import.meta.main) {
  const { count, errors, warnings } = validate(path.resolve(import.meta.dir, '../../../skills'));
  for (const warning of warnings) console.warn('Warning: ' + warning);
  for (const error of errors) console.error(error);
  console.log(
    'Checked ' + count + ' skills, ' + errors.length + ' errors, ' + warnings.length + ' warnings',
  );
  if (errors.length) process.exitCode = 1;
}
