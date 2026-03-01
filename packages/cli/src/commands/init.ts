import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import prompts from 'prompts';
import { logger } from '../utils/logger.js';

type Framework = 'vanilla' | 'react' | 'vue' | 'svelte';

interface PackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  [key: string]: unknown;
}

function readPackageJson(cwd: string): PackageJson | null {
  const pkgPath = resolve(cwd, 'package.json');
  if (!existsSync(pkgPath)) return null;
  try {
    return JSON.parse(readFileSync(pkgPath, 'utf8')) as PackageJson;
  } catch {
    return null;
  }
}

function writePackageJson(cwd: string, pkg: PackageJson): void {
  const pkgPath = resolve(cwd, 'package.json');
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
}

function createDefaultPackageJson(): PackageJson {
  return {
    name: 'my-app',
    version: '0.0.1',
    type: 'module',
    dependencies: {},
  };
}

function getSetupFileContent(framework: Framework): {
  filename: string;
  content: string;
} {
  const baseImport = `import '@systema/tokens/css';\n`;

  switch (framework) {
    case 'react':
      return {
        filename: 'systema.setup.ts',
        content:
          baseImport +
          `// Systema React components are available via @systema/react\n` +
          `// import { Button } from '@systema/react';\n`,
      };
    case 'vue':
      return {
        filename: 'systema.setup.ts',
        content:
          baseImport +
          `// Systema web components register themselves automatically.\n` +
          `// Use them directly in your Vue templates: <sys-button>Click</sys-button>\n`,
      };
    case 'svelte':
      return {
        filename: 'systema.setup.ts',
        content:
          baseImport +
          `// Systema web components register themselves automatically.\n` +
          `// Use them directly in your Svelte templates: <sys-button>Click</sys-button>\n`,
      };
    default:
      return {
        filename: 'systema.setup.ts',
        content:
          baseImport +
          `import '@systema/components';\n` +
          `// Systema web components are now registered.\n` +
          `// Use them in HTML: <sys-button>Click</sys-button>\n`,
      };
  }
}

export async function runInit(options: { cwd: string }): Promise<void> {
  const cwd = options.cwd;
  logger.step('Initializing Systema in your project...');
  logger.break();

  // Read or create package.json
  let pkg = readPackageJson(cwd);
  if (!pkg) {
    logger.info('No package.json found. Creating one...');
    pkg = createDefaultPackageJson();
  }

  // Ask for framework
  const response = await prompts(
    [
      {
        type: 'select',
        name: 'framework',
        message: 'Which framework are you using?',
        choices: [
          { title: 'Vanilla JS / HTML', value: 'vanilla' },
          { title: 'React', value: 'react' },
          { title: 'Vue', value: 'vue' },
          { title: 'Svelte', value: 'svelte' },
        ],
      },
    ],
    {
      onCancel: () => {
        logger.error('Setup cancelled.');
        process.exit(1);
      },
    }
  );

  const framework = response.framework as Framework;

  // Build dependency list
  const deps: Record<string, string> = {
    '@systema/components': 'latest',
    '@systema/tokens': 'latest',
    '@systema/css': 'latest',
  };

  if (framework === 'react') {
    deps['@systema/react'] = 'latest';
  }

  // Merge into package.json
  pkg.dependencies = { ...(pkg.dependencies ?? {}), ...deps };
  writePackageJson(cwd, pkg);
  logger.success('Updated package.json with Systema dependencies.');

  // Write setup file
  const { filename, content } = getSetupFileContent(framework);
  const setupPath = resolve(cwd, filename);
  writeFileSync(setupPath, content, 'utf8');
  logger.success(`Created ${filename}`);

  logger.break();
  logger.step(
    'Next steps: run your package manager install, then import the setup file in your entry point.'
  );
  logger.info(`  import './${filename}'`);
  logger.break();
}
