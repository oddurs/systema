import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export interface SystemaManifest {
  version: string;
  outputDir: string;
  components: string[];
}

const MANIFEST_FILE = 'systema.json';

export function readManifest(cwd: string): SystemaManifest | null {
  const manifestPath = resolve(cwd, MANIFEST_FILE);
  if (!existsSync(manifestPath)) return null;
  try {
    return JSON.parse(readFileSync(manifestPath, 'utf8')) as SystemaManifest;
  } catch {
    return null;
  }
}

export function writeManifest(cwd: string, manifest: SystemaManifest): void {
  const manifestPath = resolve(cwd, MANIFEST_FILE);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

export function getOrCreateManifest(
  cwd: string,
  outputDir: string
): SystemaManifest {
  return (
    readManifest(cwd) ?? {
      version: '1',
      outputDir,
      components: [],
    }
  );
}
