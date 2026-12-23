import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function notices(metadata: Bun.BuildMetafile) {
  const roots = new Set<string>();
  for (const output of Object.values(metadata.outputs)) {
    for (const [file, input] of Object.entries(output.inputs)) {
      if (!input.bytesInOutput) continue;
      // Use the innermost node_modules so nested versions retain their own licenses.
      const path = file.replaceAll('\\', '/');
      const match = /^((?:.*\/)?node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(path);
      if (match?.[1]) roots.add(match[1]);
    }
  }

  const sections = [...roots].sort().map((root) => {
    const manifest: unknown = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    if (
      !manifest ||
      typeof manifest !== 'object' ||
      !('name' in manifest) ||
      typeof manifest.name !== 'string' ||
      !('version' in manifest) ||
      typeof manifest.version !== 'string'
    )
      throw Error('Invalid package metadata: ' + root);
    const { name, version } = manifest;
    const licenses = readdirSync(root)
      .filter((file) => /^(?:licen[cs]e|copying|notice)(?:[.-].+)?$/i.test(file))
      .sort()
      .map((file) => ({ file, text: readFileSync(join(root, file), 'utf8').trim() }));
    if (!licenses.some(({ file, text }) => !/^notice/i.test(file) && text))
      throw Error('Missing license for bundled package ' + root);
    return [name + ' ' + version, ...licenses.map(({ text }) => text)].join('\n\n');
  });
  return sections.join('\n\n') + '\n';
}

if (import.meta.main) {
  const result = await Bun.build({
    entrypoints: ['src/cli.ts'],
    target: 'node',
    external: ['skills'],
    minify: true,
    legalComments: 'eof',
    metafile: true,
  });
  if (!result.metafile) throw Error('Missing build metadata');
  const text = notices(result.metafile);
  const [cli] = result.outputs;
  if (!cli || result.outputs.length !== 1) throw Error('Expected one CLI bundle');
  await Bun.write('dist/cli.mjs', cli);
  await Bun.write('dist/THIRD-PARTY-NOTICES.txt', text);
}
