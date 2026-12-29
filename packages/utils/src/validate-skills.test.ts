import { afterEach, expect, test } from 'bun:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validate } from './validate-skills';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-'));
afterEach(() => fs.rmSync(root, { recursive: true, force: true }));
const base = 'name: example\ndescription: Check examples';
const ui =
  'interface:\n  display_name: Example\n  short_description: Check examples\n  default_prompt: Check this';
function fixture(header = base, config = ui, body = '# Example', layer = 'workflows', name = 'example') {
  const dir = path.join(root, layer, name);
  fs.mkdirSync(path.join(dir, 'agents'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), '---\n' + header + '\n---\n' + body);
  if (config) fs.writeFileSync(path.join(dir, 'agents/openai.yaml'), config);
  return dir;
}

test('accepts supported optional fields and matching explicit invocation controls', () => {
  fixture(
    base +
      '\nmetadata: {version: "1"}\nlicense: MIT\nallowed-tools: Bash\ncompatibility: Bun\ndisable-model-invocation: true',
    ui + '\npolicy: {allow_implicit_invocation: false}',
    undefined,
    'core',
  );
  expect(validate(root)).toEqual({ count: 1, errors: [], warnings: [] });
});

for (const [header, rule] of [
  ['name: example', 'description'],
  ['name: bad--name\ndescription: ok', 'name'],
  ['name: example\ndescription: ' + 'a'.repeat(1025), 'description'],
  [base + '\ncompatibility: ' + 'a'.repeat(501), 'compatibility'],
  [base + '\nmetadata: {version: 1}', 'metadata'],
  [base + '\nunknown: true', 'unknown'],
  [base + '\nuser-invocable: "false"', 'boolean'],
  [base + '\nlicense: [', ''],
] as const) {
  test('reports invalid frontmatter ' + (rule || 'YAML'), () => {
    fixture(header);
    const errors = validate(root).errors.join('\n');
    expect(errors).toContain('workflows/example/SKILL.md:');
    expect(errors).toContain(rule);
  });
}

test('enforces internal invocation controls in both files', () => {
  fixture(base, ui, undefined, 'internal');
  const errors = validate(root).errors.join('\n');
  for (const key of [
    'disable-model-invocation',
    'user-invocable',
    'default_prompt',
    'short_description',
  ])
    expect(errors).toContain(key);
});
test('reports missing Codex metadata', () => {
  fixture(base, '');
  expect(validate(root).errors[0]).toContain('agents/openai.yaml');
});
test('checks implicit invocation defaults', () => {
  fixture(base + '\ndisable-model-invocation: true');
  expect(validate(root).errors[0]).toContain('allow_implicit_invocation: false');
});
test('checks files and headings from skill and reference documents, ignoring examples and URLs', () => {
  const dir = fixture(
    base,
    ui,
    '# Example\n[ref](notes.md#1-more-info) [web](https://example.org)\n\n`[sample](missing)`\n\n![image](missing.png)',
  );
  fs.writeFileSync(
    path.join(dir, 'notes.md'),
    '## 1. More **info**\n[back](SKILL.md#example) [bad](#gone)',
  );
  expect(validate(root).errors.sort()).toEqual([
    'workflows/example/SKILL.md: Missing link target missing.png',
    'workflows/example/notes.md: Missing heading #gone',
  ]);
});
test('checks the entire link fragment', () => {
  fixture(base, ui, '# Example\n[broken](#example#bad)');
  expect(validate(root).errors[0]).toContain('Missing heading #example#bad');
});
test('warns at 500 lines without failing', () => {
  fixture(base, ui, 'line\n'.repeat(495));
  expect(validate(root).warnings).toHaveLength(0);
  fixture(base, ui, 'line\n'.repeat(496));
  const result = validate(root);
  expect(result.warnings).toHaveLength(1);
  expect(result.errors).toEqual([]);
});

function skill(layer: string, name: string, body = '') {
  let header = base.replace('example', name);
  let config = ui;
  if (layer !== 'workflows') {
    header += '\ndisable-model-invocation: true';
    config += '\npolicy: {allow_implicit_invocation: false}';
  }
  if (layer === 'internal') {
    header += '\nuser-invocable: false';
    config = config.replace(
      'Check examples\n  default_prompt: Check this',
      '"Read by other skills. Don\'t start it by hand"',
    );
  }
  return fixture(header, config, body, layer, name);
}

test('allows only direct dependencies permitted by the layer table', () => {
  const layers = ['internal', 'core/shared', 'workflows'];
  for (const [i, layer] of layers.entries()) {
    skill(layer, 'source-' + i, '## Needs\r\n`leaf` `job` `flow`\r\n## End\r\n`unrelated`');
    skill(layer, ['leaf', 'job', 'flow'][i]!);
  }
  expect(validate(root).errors.sort()).toEqual([
    'core/shared/source-1/SKILL.md: core cannot depend on flow (workflows)',
    'core/shared/source-1/SKILL.md: core cannot depend on job (core)',
    'internal/source-0/SKILL.md: internal cannot depend on flow (workflows)',
    'internal/source-0/SKILL.md: internal cannot depend on job (core)',
    'internal/source-0/SKILL.md: internal cannot depend on leaf (internal)',
    'workflows/source-2/SKILL.md: workflows cannot depend on flow (workflows)',
  ]);
});

test('rejects unknown dependencies once and ignores paths and placeholders', () => {
  fixture(base, ui, '## Needs\n`missing` `missing` `../foo` `<name>`');
  expect(validate(root).errors).toEqual(['workflows/example/SKILL.md: Unknown dependency missing']);
});

test('warns once per undeclared skill per document, ignoring self and fenced examples', () => {
  const dir = fixture(base, ui, '## Needs\n`helper`\n## Use\n`example` `job`\n\n~~~\n`other`\n~~~');
  skill('internal', 'helper');
  skill('core/shared', 'job');
  skill('core/shared', 'other');
  fs.mkdirSync(path.join(dir, 'references'));
  fs.writeFileSync(path.join(dir, 'references/help.md'), '`helper` `/job` `$job`');
  expect(validate(root)).toEqual({
    count: 4,
    errors: [],
    warnings: [
      'workflows/example/SKILL.md: Undeclared skill reference job',
      'workflows/example/references/help.md: Undeclared skill reference job',
    ],
  });
});
