#!/usr/bin/env -S bun --no-install

// Draw direct skill dependencies from the Needs sections of SKILL.md files.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const root = path.resolve(import.meta.dir, '../../../skills');
const asset = 'assets/skill-dependencies.svg';
const output = path.resolve(root, '..', asset);
const colors = { workflows: '#cce4ff', core: '#c6f2de', internal: '#ffe5ba' };
const usage = `Usage: packages/utils/src/skill-graph.ts [--dot] [SKILL]
       packages/utils/src/skill-graph.ts --check

Draw direct skill dependencies from the Needs sections of SKILL.md files.

  SKILL       include only this skill and its recursive dependencies
  --dot       print Graphviz source instead of SVG
  --check     fail if ${asset} is out of date, without writing files or using Graphviz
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
    const needs = new Set(Array.from(section.matchAll(/`([a-z0-9-]+)`/g), (match) => match[1]!));
    skills.set(name, { layer: file.split(path.sep)[0]!, needs: Array.from(needs).sort() });
  }

  for (const [name, { needs }] of Array.from(skills)) {
    const missing = needs.filter((need) => !skills.has(need));
    if (missing.length) throw Error(`${name} needs unknown skills: ${missing.join(', ')}`);
  }
  return skills;
}

function graph(skills: Skills, start?: string) {
  // A set also visits the names added while looping over it.
  const visible = new Set(start ? [start] : Array.from(skills.keys()));
  visible.forEach((name) => skills.get(name)!.needs.forEach((need) => visible.add(need)));
  const names = Array.from(visible).sort();

  const lines = [
    'digraph skills {',
    'rankdir=LR; bgcolor="transparent"; ranksep=0.88; nodesep=0.24;',
    'node [shape=box style="rounded,filled" fontname="Helvetica" fontsize=13 fontcolor="#172536" penwidth=0 height=0.39];',
    'edge [arrowsize=0.65 penwidth=1.35];',
  ];
  let previous: string[] = [];
  for (const [layer, color] of Object.entries(colors)) {
    const members = names.filter((name) => skills.get(name)!.layer === layer);
    if (!members.length) continue;
    // Keep adjacent layers separate even when every arrow skips a layer.
    if (
      previous.length &&
      !previous.some((name) => skills.get(name)!.needs.some((need) => members.includes(need)))
    ) {
      lines.push(`"${previous[0]}" -> "${members[0]}" [style=invis];`);
    }
    lines.push('{ rank=same;', ...members.map((name) => `"${name}" [fillcolor="${color}"];`), '}');
    previous = members;
  }
  const palette = ['#2563aa', '#803eb1', '#bd521c', '#087864'];
  names
    .filter((name) => skills.get(name)!.needs.length)
    .forEach((name, i) => {
      const color = palette[i % palette.length];
      lines.push(`"${name}" [color="${color}" penwidth=1.6];`);
      for (const need of skills.get(name)!.needs)
        lines.push(`"${name}" -> "${need}" [color="${color}"];`);
    });
  return [...lines, '}'].join('\n');
}

// Use dot's node centers to draw full-height lanes behind its layout.
function labelColumns(svg: string, skills: Skills) {
  const centers = new Map<string, number>();
  for (const [, title, x] of Array.from(
    svg.matchAll(/class="node">\s*<title>([^<]+)<\/title>[^]*?<text [^>]*?\bx="([^"]+)"/g),
  )) {
    centers.set(skills.get(title!.replaceAll('&#45;', '-'))!.layer, Number(x)); // dot escapes hyphens.
  }
  const opening = svg.match(/<svg [^>]*?viewBox="([^"]+)"[^>]*>/);
  if (!opening || !centers.size) throw Error('Unexpected SVG from Graphviz');
  const [, , width, height] = opening[1]!.split(/\s+/).map(Number) as [number, number, number, number];

  const header = 46,
    fullWidth = width + 16,
    fullHeight = height + header + 8;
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
    svg
      .slice(opening.index! + opening[0].length)
      .replace(/<!--[^]*?-->\n?/g, '')
      .trim(),
  ].join('\n');
}

// Compare skills, layers and arrows, since the layout can differ between Graphviz versions.
function check(skills: Skills) {
  const svg = fs.readFileSync(output, 'utf8').replaceAll('&#45;', '-').replaceAll('&gt;', '>');
  const drawn = new Set([
    ...Array.from(
      svg.matchAll(/class="node">\s*<title>([^<]+)<\/title>\s*<path fill="([^"]+)"/g),
      ([, name, fill]) =>
        `${name} (${Object.entries(colors).find(([, color]) => color === fill)?.[0] ?? fill})`,
    ),
    ...Array.from(svg.matchAll(/class="edge">\s*<title>([^<]+)<\/title>/g), (match) => match[1]!),
  ]);
  const expected = new Set(
    Array.from(skills).flatMap(([name, { layer, needs }]) => [
      `${name} (${layer})`,
      ...needs.map((need) => `${name}->${need}`),
    ]),
  );
  const differences = [
    ...Array.from(expected)
      .filter((item) => !drawn.has(item))
      .map((item) => `  missing ${item}`),
    ...Array.from(drawn)
      .filter((item) => !expected.has(item))
      .map((item) => `  outdated ${item}`),
  ];
  if (differences.length) {
    throw Error(
      [
        `${asset} is out of date:`,
        ...differences,
        `From the repo root, run packages/utils/src/skill-graph.ts > ${asset}`,
      ].join('\n'),
    );
  }
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      check: { type: 'boolean' },
      dot: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) return console.log(usage);
  if (positionals.length > 1 || (values.check && (values.dot || positionals.length))) throw Error(usage);
  const skills = discover();
  if (values.check) return check(skills);
  const [start] = positionals;
  if (start !== undefined && !skills.has(start)) {
    throw Error(`Unknown skill: ${start}. Choose from ${Array.from(skills.keys()).sort().join(', ')}`);
  }
  const source = graph(skills, start);
  if (values.dot) return console.log(source);

  const { error, status, stdout } = spawnSync('dot', ['-Tsvg'], {
    input: source,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  if (error && 'code' in error && error.code === 'ENOENT') {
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
