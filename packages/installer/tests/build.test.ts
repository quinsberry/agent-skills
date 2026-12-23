import { expect, test } from 'bun:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { notices } from '../scripts/build';

test('notices follow bundled code and a NOTICE alone cannot replace a license', async () => {
  const root = mkdtempSync(join(tmpdir(), 'installer-build-'));
  try {
    const pkg = join(root, 'node_modules/@example/lib');
    mkdirSync(pkg, { recursive: true });
    writeFileSync(join(pkg, 'package.json'), JSON.stringify({ name: '@example/lib', version: '1.2.3' }));
    writeFileSync(join(pkg, 'NOTICE'), 'Some attribution');
    writeFileSync(join(pkg, 'index.js'), 'import "./other.js"; console.log(1)');
    writeFileSync(join(pkg, 'other.js'), 'console.log(2)');
    const entry = join(root, 'main.js');
    writeFileSync(entry, 'import "@example/lib"; import "external";');
    const { metafile } = await Bun.build({
      entrypoints: [entry],
      external: ['external'],
      metafile: true,
    });
    if (!metafile) throw Error('Missing fixture metadata');
    expect(() => notices(metafile)).toThrow('Missing license');
    writeFileSync(join(pkg, 'license.md'), 'License text');
    expect(notices(metafile)).toBe('@example/lib 1.2.3\n\nSome attribution\n\nLicense text\n');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
