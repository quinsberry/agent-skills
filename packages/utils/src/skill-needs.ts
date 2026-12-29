// Match the installer's token rules in packages/installer/src/packs.ts.
export function skillNeeds(source: string): string[] {
  const section = source.split(/^## Needs[ \t]*\r?$/m)[1]?.split(/^##? /m)[0] ?? '';
  return [...new Set(Array.from(section.matchAll(/`([a-z0-9-]+)`/g), (match) => match[1]!))];
}
