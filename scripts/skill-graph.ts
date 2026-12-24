#!/usr/bin/env bun

// Draw direct skill dependencies from the Needs sections of SKILL.md files.

/// <reference lib="es2021" />

export {};

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

const root = path.resolve(__dirname, '../skills');
const colors = { workflows: '#cce4ff', core: '#c6f2de', internal: '#ffe5ba' };
const usage = `Usage: scripts/skill-graph.ts [--dot] [SKILL]

Draw direct skill dependencies from the Needs sections of SKILL.md files.

  SKILL       include only this skill and its recursive dependencies
  --dot       print Graphviz source instead of SVG
  -h, --help  show this help`;

type Skill = { layer: string; needs: string[] };
type Skills = Map<string, Skill>;

function discover() {
  const skills: Skills = new Map();
  for (const file of fs.readdirSync(root, { recursive: true, encoding: 'utf8' }).sort()) {
    if (path.basename(file) !== 'SKILL.md') continue;
    const name = path.basename(path.dirname(file));
    if (skills.has(name)) throw Error(`Duplicate skill name: ${name}`);
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const section = source.split(/^## Needs[ \t]*$/m)[1]?.split(/^##? /m)[0] ?? '';
    const needs = new Set(Array.from(section.matchAll(/`([a-z0-9-]+)`/g), match => match[1]!));
    skills.set(name, { layer: file.split(path.sep)[0]!, needs: Array.from(needs).sort() });
  }

  for (const [name, { needs }] of Array.from(skills)) {
    const missing = needs.filter(need => !skills.has(need));
    if (missing.length) throw Error(`${name} needs unknown skills: ${missing.join(', ')}`);
  }
  return skills;
}

function graph(skills: Skills, start?: string) {
  // A set also visits the names added while looping over it.
  const visible = new Set(start ? [start] : Array.from(skills.keys()));
  visible.forEach(name => skills.get(name)!.needs.forEach(need => visible.add(need)));
  const names = Array.from(visible).sort();

  const lines = [
    'digraph skills {',
    'rankdir=LR; bgcolor="transparent"; ranksep=0.88; nodesep=0.24;',
    'node [shape=box style="rounded,filled" fontname="Helvetica" fontsize=13 fontcolor="#172536" penwidth=0 height=0.39];',
    'edge [arrowsize=0.65 penwidth=1.35];',
  ];
  let previous: string[] = [];
  for (const [layer, color] of Object.entries(colors)) {
    const members = names.filter(name => skills.get(name)!.layer === layer);
    if (!members.length) continue;
    // Keep adjacent layers separate even when every arrow skips a layer.
    if (previous.length && !previous.some(name => skills.get(name)!.needs.some(need => members.includes(need)))) {
      lines.push(`"${previous[0]}" -> "${members[0]}" [style=invis];`);
    }
    lines.push('{ rank=same;', ...members.map(name => `"${name}" [fillcolor="${color}"];`), '}');
    previous = members;
  }
  const palette = ['#2563aa', '#803eb1', '#bd521c', '#087864'];
  names.filter(name => skills.get(name)!.needs.length).forEach((name, i) => {
    const color = palette[i % palette.length];
    lines.push(`"${name}" [color="${color}" penwidth=1.6];`);
    for (const need of skills.get(name)!.needs) lines.push(`"${name}" -> "${need}" [color="${color}"];`);
  });
  return [...lines, '}'].join('\n');
}

// Use dot's node centers to draw full-height lanes behind its layout.
function labelColumns(svg: string, skills: Skills) {
  const centers = new Map<string, number>();
  for (const [, title, x] of Array.from(svg.matchAll(/class="node">\s*<title>([^<]+)<\/title>[^]*?<text [^>]*?\bx="([^"]+)"/g))) {
    centers.set(skills.get(title!.replaceAll('&#45;', '-'))!.layer, Number(x)); // dot escapes hyphens.
  }
  const opening = svg.match(/<svg [^>]*?viewBox="([^"]+)"[^>]*>/);
  if (!opening || !centers.size) throw Error('Unexpected SVG from Graphviz');
  const [, , width, height] = opening[1]!.split(/\s+/).map(Number) as [number, number, number, number];

  const header = 46, fullWidth = width + 16, fullHeight = height + header + 8;
  const columns = Array.from(centers).sort((a, b) => a[1] - b[1]);
  const lanes: string[] = [];
  let left = -8;
  columns.forEach(([layer, center], i) => {
    const next = columns[i + 1];
    const right = next ? (center + next[1]) / 2 + 4 : width + 8;
    lanes.push(
      `<rect x="${left + 3}" y="-44" width="${right - left - 6}" height="${height + 50}" rx="10" fill="#f4f7fa"/>`,
      `<text x="${(left + right) / 2}" y="-16" fill="#172536" font-size="16" font-weight="bold" text-anchor="middle">${layer[0]!.toUpperCase()}${layer.slice(1)}</text>`,
    );
    left = right;
  });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fullWidth}pt" height="${fullHeight}pt" viewBox="-8 ${-header} ${fullWidth} ${fullHeight}">`,
    '<g font-family="Helvetica, sans-serif">',
    `<rect x="-8" y="${-header}" width="${fullWidth}" height="${fullHeight}" fill="white" rx="10"/>`,
    ...lanes,
    '</g>',
    // Drop dot's comments, which include its version.
    svg.slice(opening.index! + opening[0].length).replace(/<!--[^]*?-->\n?/g, '').trim(),
  ].join('\n');
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { dot: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help) return console.log(usage);
  if (positionals.length > 1) throw Error(usage);
  const skills = discover();
  const [start] = positionals;
  if (start !== undefined && !skills.has(start)) {
    throw Error(`Unknown skill: ${start}. Choose from ${Array.from(skills.keys()).sort().join(', ')}`);
  }
  const source = graph(skills, start);
  if (values.dot) return console.log(source);

  const { error, status, stdout } = spawnSync('dot', ['-Tsvg'], {
    input: source, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'],
  });
  if (error?.code === 'ENOENT') {
    throw Error('Install Graphviz to generate SVG, or use --dot for the source.');
  }
  if (error) throw error;
  if (status !== 0) throw Error('Graphviz failed');
  console.log(labelColumns(stdout, skills));
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}

// Keep the standalone script type-checkable without installing type packages in the repo.
declare const __dirname: string;
declare const process: { exitCode: number };
declare const require: {
  (id: 'node:child_process'): {
    spawnSync(command: string, args: string[], options: { input: string; encoding: 'utf8'; stdio: string[] }): {
      error?: Error & { code?: string };
      status: number | null;
      stdout: string;
    };
  };
  (id: 'node:fs'): {
    readdirSync(dir: string, options: { recursive: boolean; encoding: 'utf8' }): string[];
    readFileSync(file: string, encoding: 'utf8'): string;
  };
  (id: 'node:path'): {
    sep: string;
    basename(file: string): string;
    dirname(file: string): string;
    join(...parts: string[]): string;
    resolve(...parts: string[]): string;
  };
  (id: 'node:util'): {
    parseArgs(config: { allowPositionals: boolean; options: Record<string, { type: 'boolean'; short?: string }> }): {
      values: Record<string, boolean | undefined>;
      positionals: string[];
    };
  };
};
