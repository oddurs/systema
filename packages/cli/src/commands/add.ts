import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';
import { logger } from '../utils/logger.js';
import { getOrCreateManifest, writeManifest } from '../utils/manifest.js';

// Resolve the registry directory (packages/core/src/components relative to this package)
function getRegistryDir(): string {
  // In the monorepo the CLI lives at packages/cli — walk up two levels to get repo root.
  const pkgCliDir = new URL('../../', import.meta.url).pathname;
  const repoRoot = resolve(pkgCliDir, '../../');
  return resolve(repoRoot, 'packages/core/src/components');
}

function listAvailableComponents(registryDir: string): string[] {
  if (!existsSync(registryDir)) return [];
  return readdirSync(registryDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}

function rewriteCoreImports(source: string, outputDir: string, fileDir: string): string {
  // Replace @systema/core imports with a relative path placeholder
  const rel = relative(fileDir, outputDir) || '.';
  return source.replace(/@systema\/core/g, rel);
}

function copyComponent(
  name: string,
  registryDir: string,
  outputDir: string,
  skipStyles: boolean
): boolean {
  const srcDir = resolve(registryDir, name);
  if (!existsSync(srcDir)) {
    logger.warn(`Component "${name}" not found in registry — skipping.`);
    return false;
  }

  const destDir = resolve(outputDir, name);
  mkdirSync(destDir, { recursive: true });

  const files = readdirSync(srcDir, { withFileTypes: true });
  for (const file of files) {
    if (!file.isFile()) continue;
    const ext = extname(file.name);

    if (skipStyles && (ext === '.css' || ext === '.scss')) continue;

    const srcFile = join(srcDir, file.name);
    const destFile = join(destDir, file.name);
    const rawContent = readFileSync(srcFile, 'utf8');

    const content = ['.ts', '.tsx', '.js', '.jsx'].includes(ext)
      ? rewriteCoreImports(rawContent, outputDir, destDir)
      : rawContent;

    writeFileSync(destFile, content, 'utf8');
  }

  logger.success(`Added component: ${name}`);
  return true;
}

export async function runAdd(
  componentArgs: string[],
  options: {
    cwd: string;
    dir: string;
    styles: boolean;
    all: boolean;
  }
): Promise<void> {
  const cwd = options.cwd;
  const outputDir = resolve(cwd, options.dir);
  const registryDir = getRegistryDir();

  const available = listAvailableComponents(registryDir);

  let toAdd: string[];
  if (options.all) {
    if (available.length === 0) {
      logger.warn('No components found in registry.');
      return;
    }
    toAdd = available;
    logger.step(`Adding all ${toAdd.length} components...`);
  } else {
    if (componentArgs.length === 0) {
      logger.error('Specify at least one component name or use --all.');
      if (available.length > 0) {
        logger.info('Available: ' + available.join(', '));
      }
      process.exit(1);
    }
    toAdd = componentArgs;
  }

  mkdirSync(outputDir, { recursive: true });

  const manifest = getOrCreateManifest(cwd, options.dir);
  let added = 0;

  for (const name of toAdd) {
    const lowerName = name.toLowerCase();
    const ok = copyComponent(lowerName, registryDir, outputDir, !options.styles);
    if (ok && !manifest.components.includes(lowerName)) {
      manifest.components.push(lowerName);
      added++;
    }
  }

  writeManifest(cwd, manifest);

  logger.break();
  if (added > 0) {
    logger.success(
      `Added ${added} component(s) to ${relative(cwd, outputDir)}/`
    );
    logger.info('Manifest updated: systema.json');
  } else {
    logger.info('No new components were added.');
  }
}

export { listAvailableComponents, getRegistryDir };
