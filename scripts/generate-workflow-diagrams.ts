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
  skills?: string[];
};

type Workflow = {
  skill: string;
  coverage: { from: string; to: string };
  approval: string; // The user approves the plan after this stage.
  outcome: string[]; // Lines shown where the workflow stops.
};

type DiagramConfig = { stages: Stage[]; workflows: Workflow[] };

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'assets/workflows');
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

  const tracks = new Set<string>();
  for (const { skill, coverage, approval, outcome } of workflows) {
    include(skill);
    if (tracks.has(skill) || available.get(skill) !== 'workflows') {
      throw Error(`Invalid or duplicate workflow: ${skill}`);
    }
    tracks.add(skill);
    const start = ids.indexOf(coverage?.from), end = ids.indexOf(coverage?.to);
    if (start < 0 || end < start) throw Error(`Invalid coverage: ${skill}`);
    const gate = ids.indexOf(approval);
    if (gate < start || gate >= end) throw Error(`Invalid approval stage: ${skill}`);
    if (!Array.isArray(outcome) || outcome.length < 1 || outcome.length > 2) {
      throw Error(`Expected one or two outcome lines: ${skill}`);
    }
  }
  const missing = Array.from(available.keys()).filter(name => available.get(name) !== 'internal' && !mapped.has(name));
  if (missing.length) throw Error(`Unmapped skills: ${missing.join(', ')}`);
}

type Theme = Record<'background' | 'ink' | 'muted' | 'rule' | 'skill' | 'approval', string> & { tracks: string[] };

const themes: Record<string, Theme> = {
  light: {
    background: '#ffffff', ink: '#1e1e1e', muted: '#5f6978', rule: '#e3e7ed',
    skill: '#1f7a35', approval: '#b34700', tracks: ['#1864ab', '#6741d9'],
  },
  dark: {
    background: '#0d1117', ink: '#e6edf3', muted: '#9aa4b2', rule: '#262d36',
    skill: '#69db7c', approval: '#ffb066', tracks: ['#79b8ff', '#c0a5ff'],
  },
};

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

async function loadFont(name: string): Promise<Font> {
  const data = await decompress(fs.readFileSync(path.join(__dirname, 'fonts', name)));
  return opentype.parse(new Uint8Array(data).buffer);
}

function render(theme: Theme, hand: Font, mono: Font) {
  const { background, ink, muted, rule, skill: green, approval: orange } = theme;
  const margin = 30, skillGap = 18, approvalText = 'You approve the plan here';
  const ids = stages.map(stage => stage.id);
  const tracks = workflows.map((workflow, i) => ({
    ...workflow,
    start: ids.indexOf(workflow.coverage.from),
    end: ids.indexOf(workflow.coverage.to),
    gate: ids.indexOf(workflow.approval),
    color: theme.tracks[i % theme.tracks.length],
  }));

  // Size columns to their text so new stages, skills and workflows still fit.
  const widest = (font: Font, size: number, texts: string[]) =>
    Math.max(0, ...texts.map(text => font.getAdvanceWidth(text, size)));
  const trackWidth = 16 + Math.max(
    widest(mono, 20, tracks.map(track => '/' + track.skill)),
    widest(hand, 16, tracks.flatMap(track => track.outcome)),
  );
  const tracksLeft = margin + widest(hand, 22, stages.map(stage => stage.label)) + 40;
  const trackX = (i: number) => tracksLeft + trackWidth * (i + 0.5);
  const skillsX = Math.round(tracksLeft + trackWidth * tracks.length + 30);
  const skillWidths = stages.map(({ skills = [] }) =>
    skills.reduce((sum, name) => sum + mono.getAdvanceWidth(name, 17) + skillGap, -skillGap));
  const width = Math.ceil(skillsX + margin + Math.max(...skillWidths, hand.getAdvanceWidth(approvalText, 17)));

  const gates = new Set(tracks.map(track => track.gate));
  const rows: number[] = [];
  stages.forEach((_, i) => rows.push(i ? rows[i - 1] + (gates.has(i - 1) ? 78 : 50) : 122));
  const between = (i: number) => (rows[i] + rows[i + 1]) / 2;
  const endsLast = tracks.some(track => track.end === stages.length - 1);
  const height = rows[rows.length - 1] + (endsLast ? 80 : 40);

  const glyphs = new Map<string, string>();
  const body: string[] = [];
  const generator = rough.generator();
  let seed = 1;

  // Match Excalidraw's Rough.js settings.
  function options(stroke: string, roughness = 1): DrawOptions {
    return { stroke, strokeWidth: 2.2, roughness, preserveVertices: true, seed: seed++ };
  }
  function draw(shape: unknown) {
    for (const p of generator.toPaths(shape)) {
      const d = p.d.replace(/\d+\.\d+/g, n => String(Number(Number(n).toFixed(2))));
      body.push(`<path d="${d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round" fill="${p.fill ?? 'none'}"/>`);
    }
  }
  function line(x: number, from: number, to: number, color: string) {
    draw(generator.line(x, from, x, to, options(color)));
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
  // Hide the row rule behind text that sits on it.
  function clear(left: number, top: number, w: number, h: number) {
    body.push(`<rect x="${left.toFixed(1)}" y="${top}" width="${w.toFixed(1)}" height="${h}" fill="${background}"/>`);
  }

  text(hand, 'Hand off the whole job', tracksLeft + trackWidth * tracks.length / 2, 34, 18, muted, true);
  text(hand, 'Or run one step', skillsX, 34, 18, muted);

  stages.forEach(({ label, skills = [] }, i) => {
    if (i < stages.length - 1) {
      body.push(`<path d="M${margin} ${between(i)}H${width - margin}" stroke="${rule}"/>`);
    }
    text(hand, label, margin, rows[i] + 7, 22, skills.length ? ink : muted);
    if (!skills.length) text(hand, 'Not covered', skillsX, rows[i] + 6, 17, muted);
    let x = skillsX;
    for (const name of skills) {
      text(mono, name, x, rows[i] + 6, 17, green);
      x += mono.getAdvanceWidth(name, 17) + skillGap;
    }
  });
  gates.forEach(gate => {
    clear(skillsX - 5, between(gate) - 13, hand.getAdvanceWidth(approvalText, 17) + 10, 26);
    text(hand, approvalText, skillsX, between(gate) + 6, 17, orange);
  });

  tracks.forEach(({ skill, start, end, gate, outcome, color }, i) => {
    const x = trackX(i);
    text(mono, '/' + skill, x, 70, 20, color, true);
    rows.forEach((y, row) => {
      // The outcome fills the row after the last stage.
      if (row < start || row > end + 1) {
        body.push(`<path d="M${(x - 6).toFixed(1)} ${y}h12" stroke="${muted}" stroke-width="2" stroke-linecap="round"/>`);
      }
      if (row < start || row > end) return;
      const last = row === end;
      if (!last) {
        const from = y + 11, to = rows[row + 1] - (row + 1 === end ? 12 : 11);
        if (row === gate) {
          const middle = between(row);
          line(x, from, middle - 10, color);
          line(x, middle + 10, to, color);
          draw(generator.polygon(
            [[x, middle - 10], [x + 10, middle], [x, middle + 10], [x - 10, middle]],
            { ...options(orange, 0.5), fill: orange, fillStyle: 'solid' },
          ));
        } else line(x, from, to, color);
      }
      const size = last ? 24 : 20;
      draw(generator.ellipse(x, y, size, size, {
        ...options(color, 0.6), curveFitting: 1, fill: last ? color : background, fillStyle: 'solid',
      }));
    });
    outcome.forEach((value, row) => {
      const y = rows[end] + 36 + 20 * row, w = hand.getAdvanceWidth(value, 16);
      clear(x - w / 2 - 5, y - 16, w + 10, 22);
      text(hand, value, x, y, 16, color, true);
    });
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">`,
    `<title>Development stages covered by ${escape(workflows.map(workflow => workflow.skill).join(' and '))}</title>`,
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
  const expected = new Set<string>();
  for (const [name, theme] of Object.entries(themes)) {
    const file = `development-${name}.svg`;
    expected.add(file);
    const target = path.join(output, file);
    const svg = render(theme, hand, mono);
    if (!check) fs.writeFileSync(target, svg);
    else if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== svg) {
      throw Error(`Missing or outdated ${file}. Run scripts/generate-workflow-diagrams.ts.`);
    }
  }
  for (const file of fs.readdirSync(output)) {
    if (file.endsWith('.svg') && !expected.has(file)) throw Error(`Remove obsolete diagram: ${file}`);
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
  curveFitting?: number;
  fill?: string;
  fillStyle?: string;
};
