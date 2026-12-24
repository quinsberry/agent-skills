#!/usr/bin/env bun

/// <reference lib="es2021" />

export {};

const fs = require('node:fs');
const path = require('node:path');
const { YAML } = require('bun');
const opentype = require('opentype.js@1.3.4');
const rough = require('roughjs@4.6.6');
const { decompress } = require('wawoff2@2.0.1');

type Stage = {
  id: string;
  label: string;
  note?: string; // What happens in the stage. The last stage shows the workflow's outcome instead.
  approval?: string; // What the user approves during the stage. Drawn on the line to the next stage.
  skills?: string[];
  optional?: string[]; // Skills that run only when needed.
};

type Workflow = {
  skill: string;
  summary: string;
  stages: string[];
  outcome: string;
  omitted?: string[]; // Needed skills left out because the default run skips them.
};

type DiagramConfig = { stages: Stage[]; workflows: Workflow[] };

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'assets/workflows');
const { stages, workflows } = YAML.parse(
  fs.readFileSync(path.join(__dirname, 'development-workflows.yaml'), 'utf8')
) as DiagramConfig;

const stageById = new Map(stages.map(stage => [stage.id, stage] as [string, Stage]));
// Skills can sit in domain folders inside their layer, so find them all instead of guessing paths.
const skillFiles = new Map<string, { layer: string; file: string }>();
for (const file of fs.readdirSync(path.join(root, 'skills'), { recursive: true, encoding: 'utf8' })) {
  if (path.basename(file) !== 'SKILL.md') continue;
  skillFiles.set(path.basename(path.dirname(file)), { layer: file.split(path.sep)[0], file: path.join(root, 'skills', file) });
}
const isInternal = (name: string) => skillFiles.get(name)?.layer === 'internal';
const skillsIn = ({ optional = [], skills = [] }: Stage) => [...skills, ...optional];

function validate() {
  if (!stages.length || stageById.size !== stages.length) throw Error('Expected unique stage IDs');
  const used = new Set(workflows.flatMap(workflow => workflow.stages));
  for (const { id, label } of stages) {
    if (!id || !label || !used.has(id)) throw Error(`Invalid or unused stage: ${id}`);
  }
  if (new Set(workflows.map(workflow => workflow.skill)).size !== workflows.length) throw Error('Duplicate workflow');

  for (const { skill, summary, stages: ids, outcome, omitted = [] } of workflows) {
    const found = skillFiles.get(skill);
    if (found?.layer !== 'workflows') throw Error(`Unknown workflow: ${skill}`);
    if (!summary || !outcome) throw Error(`Missing summary or outcome: ${skill}`);
    const source = fs.readFileSync(found.file, 'utf8');

    // Stage names and numbers must match the lines the workflow shows while it runs.
    const announced = source.match(/^- \*\*Stage names and numbers\*\* are fixed: ([^.]+)\./m)?.[1];
    const drawn = ids.map((id, i) => {
      const stage = stageById.get(id);
      if (!stage) throw Error(`Unknown stage in ${skill}: ${id}`);
      if (i < ids.length - 1 && !stage.note) throw Error(`Missing note: ${id}`);
      if (i === ids.length - 1 && stage.approval) throw Error(`The last stage can't have an approval: ${id}`);
      return `${stage.label} ${i + 1}/${ids.length}`;
    }).join(', ');
    if (announced !== drawn) throw Error(`Stages of ${skill} differ from its SKILL.md: ${drawn}`);

    // Every skill the workflow reads directly appears in a stage or is omitted on purpose, and nothing else does.
    const section = source.split(/^## Needs[ \t]*$/m)[1]?.split(/^##? /m)[0] ?? '';
    const needs = Array.from(new Set(Array.from(section.matchAll(/`([a-z0-9-]+)`/g), match => match[1])));
    const drawnSkills = ids.flatMap(id => skillsIn(stageById.get(id)!));
    const both = omitted.filter(name => drawnSkills.includes(name));
    if (both.length) throw Error(`Skills of ${skill} both omitted and in a stage: ${both.join(', ')}`);
    const listed = new Set([...omitted, ...drawnSkills]);
    const unknown = Array.from(listed).filter(name => !['core', 'internal'].includes(skillFiles.get(name)?.layer ?? ''));
    if (unknown.length) throw Error(`Not core or internal skills in ${skill}: ${unknown.join(', ')}`);
    const wrong = [...needs.filter(name => !listed.has(name)), ...Array.from(listed).filter(name => !needs.includes(name))];
    if (wrong.length) throw Error(`Skills in the stages of ${skill} differ from its Needs: ${wrong.join(', ')}`);
  }
}

const background = '#0d1117', ink = '#e6edf3', muted = '#9aa4b2';
// One color per skill layer, so a workflow never looks like a core skill.
const workflowColor = '#79b8ff', coreColor = '#69db7c', internalColor = '#9aa4b2', approvalColor = '#ffb066';

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

async function loadFont(name: string): Promise<Font> {
  const data = await decompress(fs.readFileSync(path.join(__dirname, 'fonts', name)));
  return opentype.parse(new Uint8Array(data).buffer);
}

function render(workflow: Workflow, hand: Font, mono: Font) {
  const margin = 30, trackY = 138, chipHeight = 30, chipGap = 10, columnGap = 22;
  const title = '/' + workflow.skill;
  const steps = workflow.stages.map(id => stageById.get(id)!);
  const end = steps.length - 1;
  const chipWidth = (name: string) => mono.getAdvanceWidth(name, 16) + 20;
  function wrap(value: string, maxWidth: number) {
    const lines = [''];
    for (const word of value.split(' ')) {
      const next = `${lines[lines.length - 1]} ${word}`.trim();
      if (lines[lines.length - 1] && hand.getAdvanceWidth(next, 17) > maxWidth) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    return lines;
  }
  const notes = steps.map((stage, i) => wrap(i === end ? workflow.outcome : stage.note!, 142));
  const approvals = steps.map(stage => stage.approval ? wrap(stage.approval, 170) : []);

  // Size each column to its text. Nodes sit at the left edge of their column.
  const columns = steps.map((stage, i) => Math.max(
    hand.getAdvanceWidth(stage.label, 23),
    ...notes[i].map(value => hand.getAdvanceWidth(value, 17)),
    ...approvals[i].map(value => hand.getAdvanceWidth(value, 17)),
    ...skillsIn(stage).map(chipWidth),
  ));
  const lefts: number[] = [];
  steps.forEach((_, i) => lefts.push(i ? lefts[i - 1] + columns[i - 1] + columnGap : margin));
  const chipsY = trackY + 76 + 21 * Math.max(0, ...notes.filter((_, i) => skillsIn(steps[i]).length).map(lines => lines.length));
  const height = chipsY + Math.max(...steps.map(stage => skillsIn(stage).length)) * (chipHeight + chipGap) + 58;
  const titleWidth = mono.getAdvanceWidth(title, 22) + 28, summaryX = margin + titleWidth + 18;

  // Explain only the kinds of skills this diagram shows.
  const skillKinds = [
    { label: 'Core skill', internal: false, optional: false },
    { label: 'Core skill, only if needed', internal: false, optional: true },
    { label: 'Internal skill, not run by hand', internal: true, optional: false },
    { label: 'Internal skill, only if needed', internal: true, optional: true },
  ].filter(({ internal, optional }) => steps.some(stage =>
    ((optional ? stage.optional : stage.skills) ?? []).some(name => isInternal(name) === internal)));
  const legend: [string, (x: number, y: number) => void][] = [
    ['Workflow', (x, y) => box(x, y - 8, 24, 16, workflowColor, 'filled')],
    ...skillKinds.map(({ label, internal, optional }): [string, (x: number, y: number) => void] => [
      label, (x, y) => box(x, y - 8, 24, 16, internal ? internalColor : coreColor, optional ? 'dashed' : 'outlined'),
    ]),
    ...(steps.some(stage => stage.approval)
      ? [['Your approval', (x, y) => diamond(x + 12, y, 9)] as [string, (x: number, y: number) => void]] : []),
  ];
  const legendGap = 24, legendWidth = (label: string) => 34 + hand.getAdvanceWidth(label, 16);
  const width = Math.ceil(margin + Math.max(
    lefts[end] + columns[end],
    summaryX + hand.getAdvanceWidth(workflow.summary, 19),
    legend.reduce((x, [label]) => x + legendWidth(label) + legendGap, margin - legendGap),
  ));

  const glyphs = new Map<string, string>();
  const body: string[] = [];
  const generator = rough.generator();
  let seed = 1;

  // Match Excalidraw's Rough.js settings.
  function options(stroke: string, roughness = 1): DrawOptions {
    return { stroke, strokeWidth: 2.2, roughness, preserveVertices: true, seed: seed++ };
  }
  function draw(shape: unknown, dashed = false) {
    for (const p of generator.toPaths(shape)) {
      const d = p.d.replace(/\d+\.\d+/g, n => String(Number(Number(n).toFixed(2))));
      body.push(`<path d="${d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round"${dashed ? ' stroke-dasharray="5 6"' : ''} fill="${p.fill ?? 'none'}"/>`);
    }
  }
  function line(x1: number, y1: number, x2: number, y2: number, color: string) {
    draw(generator.line(x1, y1, x2, y2, options(color)));
  }
  // Outline text so the SVG works without installed fonts. Define each glyph once to keep the file small.
  function text(font: Font, value: string, x: number, y: number, size: number, color: string, centered = false) {
    const missing = Array.from(value).find(char => !font.charToGlyphIndex(char));
    if (missing) throw Error(`No glyph for "${missing}" in "${value}"`);
    const left = centered ? x - font.getAdvanceWidth(value, size) / 2 : x;
    const uses: string[] = [];
    font.forEachGlyph(value, 0, 0, font.unitsPerEm, {}, (glyph, offset) => {
      const d = glyph.getPath(0, 0, font.unitsPerEm).toPathData(0);
      if (!d) return;
      const id = (font === hand ? 'h' : 'm') + glyph.index;
      glyphs.set(id, `<path id="${id}" d="${d}"/>`);
      uses.push(`<use href="#${id}" x="${Math.round(offset)}"/>`);
    });
    const scale = Number((size / font.unitsPerEm).toFixed(5));
    body.push(`<g aria-label="${escape(value)}" fill="${color}" transform="translate(${left.toFixed(1)} ${y}) scale(${scale})">${uses.join('')}</g>`);
  }
  function box(x: number, y: number, w: number, h: number, color: string, style: 'filled' | 'outlined' | 'dashed') {
    const r = 9, right = x + w, bottom = y + h;
    draw(generator.path(
      `M${x + r} ${y}L${right - r} ${y}Q${right} ${y} ${right} ${y + r}L${right} ${bottom - r}Q${right} ${bottom} ${right - r} ${bottom}`
        + `L${x + r} ${bottom}Q${x} ${bottom} ${x} ${bottom - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}`,
      {
        ...options(color, 0.5), strokeWidth: 1.8, disableMultiStroke: style === 'dashed',
        ...(style === 'filled' ? { fill: color, fillStyle: 'solid' } : {}),
      },
    ), style === 'dashed');
  }
  function diamond(x: number, y: number, r: number) {
    draw(generator.polygon(
      [[x, y - r], [x + r, y], [x, y + r], [x - r, y]],
      { ...options(approvalColor, 0.5), fill: approvalColor, fillStyle: 'solid' },
    ));
  }

  // The track hangs from the workflow's name: the workflow runs every stage along it.
  box(margin, 26, titleWidth, 42, workflowColor, 'filled');
  text(mono, title, margin + 14, 54, 22, background);
  text(hand, workflow.summary, summaryX, 53, 19, muted);
  line(margin + 17, 70, margin + 17, trackY - 17, workflowColor);

  steps.forEach((stage, i) => {
    const left = lefts[i], x = left + 17, last = i === end;
    if (!last) {
      const from = x + 17, to = lefts[i + 1], lines = approvals[i];
      if (lines.length) {
        const middle = (from + to) / 2;
        line(from, trackY, middle - 13, trackY, workflowColor);
        line(middle + 13, trackY, to, trackY, workflowColor);
        diamond(middle, trackY, 12);
        // Center the label over the diamond, but keep it clear of the line down from the workflow's name.
        const center = Math.max(middle, margin + 30 + Math.max(...lines.map(value => hand.getAdvanceWidth(value, 17))) / 2);
        lines.forEach((value, row) => text(hand, value, center, trackY - 25 - 21 * (lines.length - 1 - row), 17, approvalColor, true));
      } else line(from, trackY, to, trackY, workflowColor);
    }
    draw(generator.ellipse(x, trackY, 34, 34, {
      ...options(workflowColor, 0.6), curveFitting: 1, fill: last ? workflowColor : background, fillStyle: 'solid',
    }));
    text(hand, String(i + 1), x, trackY + 7, 19, last ? background : workflowColor, true);
    text(hand, stage.label, left, trackY + 50, 23, ink);
    notes[i].forEach((value, row) => text(hand, value, left, trackY + 75 + 21 * row, 17, last ? workflowColor : muted));

    skillsIn(stage).forEach((name, row) => {
      const top = chipsY + row * (chipHeight + chipGap);
      const color = isInternal(name) ? internalColor : coreColor;
      box(left, top, chipWidth(name), chipHeight, color, stage.optional?.includes(name) ? 'dashed' : 'outlined');
      text(mono, name, left + 10, top + 20, 16, color);
    });
  });

  let legendX = margin;
  for (const [label, mark] of legend) {
    mark(legendX, height - 28);
    text(hand, label, legendX + 34, height - 23, 16, muted);
    legendX += legendWidth(label) + legendGap;
  }

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">`,
    `<title>${escape(`Stages of the ${workflow.skill} workflow and the skills it uses`)}</title>`,
    `<defs>${Array.from(glyphs.values()).join('\n')}</defs>`,
    `<rect width="100%" height="100%" fill="${background}"/>`,
    ...body,
    '</svg>',
    '',
  ].join('\n');
}

async function main() {
  const check = process.argv.includes('--check');
  validate();
  const hand = await loadFont('Excalifont-Regular.woff2');
  const mono = await loadFont('ComicShanns-Regular.woff2');
  if (!check) fs.mkdirSync(output, { recursive: true });
  const files = new Set<string>();
  for (const workflow of workflows) {
    const file = `${workflow.skill}.svg`, target = path.join(output, file);
    files.add(file);
    const svg = render(workflow, hand, mono);
    if (!check) fs.writeFileSync(target, svg);
    else if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== svg) {
      throw Error(`Missing or outdated ${file}. Run scripts/generate-workflow-diagrams.ts.`);
    }
  }
  for (const name of fs.readdirSync(output)) {
    if (name.endsWith('.svg') && !files.has(name)) throw Error(`Remove obsolete diagram: ${name}`);
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

// Keep the standalone script type-checkable without installing type packages in the repo.
declare const __dirname: string;
declare const process: { argv: string[]; exitCode: number };
declare const require: {
  (id: 'node:fs'): {
    readdirSync(dir: string, options?: { recursive: boolean; encoding: 'utf8' }): string[];
    readFileSync(file: string): Uint8Array;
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
  (id: `opentype.js@${string}`): { parse(data: ArrayBuffer): Font };
  (id: `wawoff2@${string}`): { decompress(data: Uint8Array): Promise<Uint8Array> };
  (id: `roughjs@${string}`): {
    generator(): {
      line(x1: number, y1: number, x2: number, y2: number, options: DrawOptions): unknown;
      ellipse(x: number, y: number, width: number, height: number, options: DrawOptions): unknown;
      path(d: string, options: DrawOptions): unknown;
      polygon(points: [number, number][], options: DrawOptions): unknown;
      toPaths(shape: unknown): { d: string; stroke: string; strokeWidth: number; fill?: string }[];
    };
  };
};

type Glyph = { index: number; getPath(x: number, y: number, size: number): { toPathData(precision: number): string } };

type Font = {
  unitsPerEm: number;
  charToGlyphIndex(char: string): number;
  getAdvanceWidth(text: string, size: number): number;
  forEachGlyph(text: string, x: number, y: number, size: number, options: object, callback: (glyph: Glyph, x: number) => void): void;
};

type DrawOptions = {
  stroke: string;
  strokeWidth: number;
  roughness: number;
  seed: number;
  preserveVertices: boolean;
  disableMultiStroke?: boolean;
  curveFitting?: number;
  fill?: string;
  fillStyle?: string;
};
