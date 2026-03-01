/**
 * CDN Bundle Script
 *
 * Generates pre-built ESM bundles from @systema/cdn using esbuild.
 * Run after building all packages:
 *
 *   pnpm build && node scripts/bundle-cdn.mjs
 *
 * Output files in dist/cdn/:
 *   systema.min.js          — all components + icons, minified
 *   systema.min.js.map      — source map
 *   systema-icons.min.js    — icons only, minified
 *
 * Requires esbuild:
 *   pnpm add -D esbuild
 *
 * Options:
 *   --external-lit   Keep lit as an external dependency (reduces bundle size
 *                    when you load lit separately via CDN/import map)
 *   --no-minify      Skip minification (useful for debugging)
 *
 * Examples:
 *   node scripts/bundle-cdn.mjs
 *   node scripts/bundle-cdn.mjs --external-lit
 *   node scripts/bundle-cdn.mjs --no-minify
 */

import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const externalLit = args.includes('--external-lit');
const minify = !args.includes('--no-minify');

const root = resolve(process.cwd());
const outdir = resolve(root, 'dist/cdn');
mkdirSync(outdir, { recursive: true });

const external = externalLit
  ? ['lit', 'lit/*', '@lit/reactive-element', '@lit/reactive-element/*']
  : [];

const suffix = minify ? '.min' : '';

const result = await build({
  entryPoints: {
    [`systema${suffix}`]: resolve(root, 'packages/cdn/src/index.js'),
    [`systema-icons${suffix}`]: resolve(root, 'packages/icons/dist/index.js'),
  },
  bundle: true,
  format: 'esm',
  outdir,
  minify,
  sourcemap: true,
  external,
  metafile: true,
  logLevel: 'info',
});

const outputs = Object.entries(result.metafile.outputs);
console.log('\nBundle sizes:');
for (const [file, meta] of outputs) {
  if (!file.endsWith('.map')) {
    const kb = (meta.bytes / 1024).toFixed(1);
    console.log(`  ${file}: ${kb} kB`);
  }
}

console.log(`\nBundles written to ${outdir}/`);
console.log(`\nUsage in HTML:`);
console.log(`  <!-- All components + icons, self-contained -->`);
console.log(`  <script type="module" src="/assets/systema${suffix}.js"></script>`);
if (externalLit) {
  console.log(`\n  <!-- Also load lit (excluded from bundle): -->`);
  console.log(`  <script type="importmap">`);
  console.log(`    { "imports": { "lit": "https://esm.sh/lit@3", "lit/": "https://esm.sh/lit@3/" } }`);
  console.log(`  </script>`);
}
console.log(`\n  <!-- Or via CDN directly (no self-hosting needed): -->`);
console.log(`  <script type="module">import 'https://esm.sh/@systema/cdn@latest'</script>`);
