#!/usr/bin/env bun

/// <reference lib="es2021" />

export {};

const fs = require('node:fs');
const path = require('node:path');
const { YAML } = require('bun');
const opentype = require('opentype.js@1.3.4');
const rough = require('roughjs@4.6.6');

type Stage = {
  id: string;
  label: string;
  skills?: string[];
};

type Workflow = {
  skill: string;
  title: string;
  coverage: { from: string; to: string };
};

type DiagramConfig = { stages: Stage[]; workflows: Workflow[] };

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'assets/workflows');
const font = opentype.loadSync(require.resolve('@fontsource/caveat@5.3.1/files/caveat-latin-700-normal.woff'));
const { stages, workflows } = YAML.parse(
  fs.readFileSync(path.join(__dirname, 'development-workflows.yaml'), 'utf8')
) as DiagramConfig;

function validate() {
  const available = new Map<string, string>();
  for (const file of fs.readdirSync(path.join(root, 'skills'), { recursive: true, encoding: 'utf8' })) {
    if (path.basename(file) !== 'SKILL.md') continue;
    const [layer, domain] = file.split(path.sep);
    const name = path.basename(path.dirname(file));
    if (available.has(name)) throw Error(`Duplicate skill: ${name}`);
    if (layer === 'core' && domain !== 'engineering') continue;
    available.set(name, layer);
  }

  const mapped = new Set<string>();
  function include(name: string) {
    if (!available.has(name)) throw Error(`Unknown engineering skill: ${name}`);
    if (available.get(name) === 'internal') throw Error(`Internal skill: ${name}`);
    mapped.add(name);
  }

  const ids = stages.map(stage => stage.id);
  if (!ids.length || new Set(ids).size !== ids.length) throw Error('Expected unique stage IDs');
  for (const { id, label, skills = [] } of stages) {
    if (!id || !label || !Array.isArray(skills)) throw Error(`Invalid stage: ${id}`);
    skills.forEach(include);
  }

  const diagrams = new Set<string>();
  for (const { skill, title, coverage } of workflows) {
    include(skill);
    if (!title || diagrams.has(skill) || available.get(skill) !== 'workflows') {
      throw Error(`Invalid or duplicate workflow: ${skill}`);
    }
    diagrams.add(skill);
    const start = ids.indexOf(coverage?.from);
    if (start < 0 || ids.indexOf(coverage?.to) < start) throw Error(`Invalid coverage: ${skill}`);
  }
  const missing = Array.from(available.keys()).filter(name => available.get(name) !== 'internal' && !mapped.has(name));
  if (missing.length) throw Error(`Unmapped skills: ${missing.join(', ')}`);
}

const ink = '#202939', blue = '#2356bc', green = '#08785e', gray = '#697382';
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Reserve space only where labels share a row, so long names can use adjacent empty space.
function layout() {
  const right: number[] = [];
  let previous = 0;
  return stages.map(({ label, skills = [] }) => {
    const widths: number[] = [font.getAdvanceWidth(label, 40), ...skills.map(name => name.length * 15)];
    const x = Math.ceil(Math.max(previous + 90, ...widths.map((w, i) => (right[i] ?? 0) + 26 + w / 2)));
    widths.forEach((w, i) => { right[i] = x + w / 2; });
    previous = x;
    return { x, edge: Math.max(...right), rows: skills.length };
  });
}

function render({ skill, title, coverage }: Workflow) {
  const columns = layout();
  const first = columns[stages.findIndex(stage => stage.id === coverage.from)].x;
  const last = columns[stages.findIndex(stage => stage.id === coverage.to)].x;
  const start = first - 30, end = last + 30;
  const width = Math.ceil(columns[columns.length - 1].edge + 40);
  const height = 330 + 40 * Math.max(...columns.map(column => column.rows));
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<title>${escape(title)} — ${skill}</title>`,
    '<rect width="100%" height="100%" fill="white"/>',
  ];

  const generator = rough.generator();
  let seed = 1;
  function draw(shape: unknown) {
    for (const p of generator.toPaths(shape)) {
      svg.push(`<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill}"/>`);
    }
  }
  function line(points: [number, number][], stroke: string, strokeWidth = 3) {
    draw(generator.linearPath(points, { stroke, strokeWidth, roughness: 0.8, seed: seed++ }));
  }
  function name(text: string, x: number, y: number, size: number, color: string) {
    svg.push(`<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-family="Menlo,monospace" font-size="${size}" font-weight="bold">${escape(text)}</text>`);
  }
  // Outline handwritten labels so the SVG works without installed fonts or network access.
  function label(text: string, left: number, y: number, size: number, color: string) {
    const d = font.getPath(text, left, y, size).toPathData(2);
    svg.push(`<path aria-label="${escape(text).replaceAll('"', '&quot;')}" fill="${color}" d="${d}"/>`);
  }

  label(title, 30, 65, 57, ink);
  line([[start, 188], [start, 155], [end, 155], [end, 188]], blue, 4);
  name(skill, (first + last) / 2, 135, 39, blue);
  line([[columns[0].x, 272], [width - 18, 272], [width - 38, 260]], gray);
  line([[width - 18, 272], [width - 38, 284]], gray);

  stages.forEach((stage, i) => {
    const { x } = columns[i];
    const stroke = x >= first && x <= last ? blue : gray;
    draw(generator.circle(x, 272, 24, {
      fill: 'white', fillStyle: 'solid', stroke, strokeWidth: 4, roughness: 0.65, seed: seed++,
    }));
    label(stage.label, x - font.getAdvanceWidth(stage.label, 40) / 2, 242, 40, stage.skills?.length ? ink : gray);
    stage.skills?.forEach((s, row) => name(s, x, 339 + 40 * row, 24, green));
  });
  return [...svg, '</svg>', ''].join('\n');
}

function main() {
  const check = process.argv.includes('--check');
  validate();
  if (!check) fs.mkdirSync(output, { recursive: true });
  const expected = new Set<string>();
  for (const workflow of workflows) {
    const file = workflow.skill + '.svg';
    expected.add(file);
    const target = path.join(output, file);
    const svg = render(workflow);
    if (!check) fs.writeFileSync(target, svg);
    else if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== svg) {
      throw Error(`Missing or outdated ${file}. Run scripts/generate-workflow-diagrams.ts.`);
    }
  }
  for (const file of fs.readdirSync(output)) {
    if (file.endsWith('.svg') && !expected.has(file)) throw Error(`Remove obsolete diagram: ${file}`);
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

// Keep the standalone script type-checkable without installing type packages in the repo.
declare const __dirname: string;
declare const process: { argv: string[]; exitCode: number };
declare const require: {
  (id: 'node:fs'): {
    readdirSync(dir: string, options?: { recursive: boolean; encoding: 'utf8' }): string[];
    readFileSync(file: string, encoding: 'utf8'): string;
    writeFileSync(file: string, content: string): void;
    mkdirSync(dir: string, options: { recursive: true }): void;
    existsSync(file: string): boolean;
  };
  (id: 'node:path'): {
    sep: string;
    basename(file: string): string;
    dirname(file: string): string;
    join(...parts: string[]): string;
    resolve(...parts: string[]): string;
  };
  (id: 'bun'): { YAML: { parse(source: string): unknown } };
  (id: `opentype.js@${string}`): {
    loadSync(file: string): {
      getAdvanceWidth(text: string, size: number): number;
      getPath(text: string, x: number, y: number, size: number): { toPathData(precision: number): string };
    };
  };
  (id: `roughjs@${string}`): {
    generator(): {
      linearPath(points: [number, number][], options: DrawOptions): unknown;
      circle(x: number, y: number, diameter: number, options: DrawOptions): unknown;
      toPaths(shape: unknown): { d: string; stroke: string; strokeWidth: number; fill: string }[];
    };
  };
  resolve(id: string): string;
};

type DrawOptions = {
  stroke: string;
  strokeWidth: number;
  roughness: number;
  seed: number;
  fill?: string;
  fillStyle?: string;
};
