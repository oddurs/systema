import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { logger } from '../utils/logger.js';

interface TokensBuildOptions {
  cwd: string;
  config: string;
}

export function runTokensBuild(options: TokensBuildOptions): void {
  logger.step('Building design tokens...');

  const configPath = resolve(options.cwd, options.config);

  if (!existsSync(configPath)) {
    logger.warn(
      `No style-dictionary config found at "${options.config}". ` +
        `Create a config file or point to one with --config.`
    );
    logger.info('Example: systema tokens build --config sd.config.js');
    return;
  }

  try {
    // Delegate to style-dictionary CLI
    const cmd = `npx style-dictionary build --config ${options.config}`;
    logger.info(`Running: ${cmd}`);
    execSync(cmd, { cwd: options.cwd, stdio: 'inherit' });
    logger.success('Token build complete.');
  } catch {
    logger.error('Token build failed. See output above for details.');
    process.exit(1);
  }
}
