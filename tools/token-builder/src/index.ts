/**
 * @systema/token-builder
 *
 * Custom build pipeline for W3C DTCG design tokens.
 * Reads .tokens.json source files and generates CSS custom properties.
 */
export { buildTokens } from './config.js';

// CLI entry point: run build when executed directly
const isDirectRun =
  process.argv[1]?.endsWith('token-builder/src/index.ts') ||
  process.argv[1]?.endsWith('token-builder/dist/index.js');

if (isDirectRun) {
  const { buildTokens } = await import('./config.js');
  console.log('Building tokens...');
  await buildTokens();
  console.log('Token build complete.');
}
