/**
 * Bundle Size Analysis Script
 *
 * Measures each component's individual bundle size (raw + gzipped),
 * lists dependencies, and flags any component exceeding 5 KB gzipped.
 *
 * Usage:
 *   node scripts/bundle-analysis.mjs
 *
 * Requires: esbuild (pnpm add -D esbuild)
 */

import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { resolve, basename } from 'node:path'
import { readdirSync, statSync, readFileSync } from 'node:fs'

const root = resolve(process.cwd())
const componentsDir = resolve(root, 'packages/components/dist')
const GZIP_THRESHOLD_KB = 5

// Discover all component directories under dist/
const componentDirs = readdirSync(componentsDir).filter((name) => {
  const fullPath = resolve(componentsDir, name)
  return statSync(fullPath).isDirectory() && name !== '__tests__'
})

// Map component name to its entry point
const entryPoints = {}
for (const dir of componentDirs) {
  const indexPath = resolve(componentsDir, dir, 'index.js')
  try {
    statSync(indexPath)
    entryPoints[dir] = indexPath
  } catch {
    // No index.js, skip
  }
}

// Also measure the full bundle
const fullIndexPath = resolve(componentsDir, 'index.js')
try {
  statSync(fullIndexPath)
  entryPoints['__all__'] = fullIndexPath
} catch {
  // No full index
}

console.log('Analyzing bundle sizes...\n')

const results = []

for (const [name, entryPoint] of Object.entries(entryPoints)) {
  try {
    const result = await build({
      entryPoints: [entryPoint],
      bundle: true,
      format: 'esm',
      write: false,
      minify: true,
      metafile: true,
      external: ['lit', 'lit/*', '@lit/reactive-element', '@lit/reactive-element/*'],
      logLevel: 'silent',
    })

    const code = result.outputFiles[0].contents
    const rawBytes = code.length
    const gzippedBytes = gzipSync(code).length

    // Extract dependencies from metafile
    const deps = new Set()
    for (const input of Object.keys(result.metafile.inputs)) {
      if (input.includes('node_modules')) {
        const parts = input.split('node_modules/')
        const pkg = parts[parts.length - 1].split('/')[0]
        if (pkg.startsWith('@')) {
          const scope = pkg
          const pkgName = parts[parts.length - 1].split('/')[1]
          deps.add(`${scope}/${pkgName}`)
        } else {
          deps.add(pkg)
        }
      } else if (input.includes('@systema/')) {
        const match = input.match(/@systema\/[^/]+/)
        if (match) deps.add(match[0])
      }
    }

    // Also detect internal cross-component dependencies
    const internalDeps = new Set()
    for (const input of Object.keys(result.metafile.inputs)) {
      if (!input.includes('node_modules')) {
        const dirMatch = input.match(/packages\/components\/dist\/([^/]+)\//)
        if (dirMatch && dirMatch[1] !== name) {
          internalDeps.add(dirMatch[1])
        }
      }
    }

    results.push({
      name,
      rawBytes,
      gzippedBytes,
      rawKB: (rawBytes / 1024).toFixed(1),
      gzippedKB: (gzippedBytes / 1024).toFixed(1),
      deps: [...deps].sort(),
      internalDeps: [...internalDeps].sort(),
      overThreshold: gzippedBytes / 1024 > GZIP_THRESHOLD_KB,
    })
  } catch (err) {
    results.push({
      name,
      rawBytes: 0,
      gzippedBytes: 0,
      rawKB: '-',
      gzippedKB: '-',
      deps: [],
      internalDeps: [],
      overThreshold: false,
      error: err.message,
    })
  }
}

// Sort by gzipped size descending, but keep __all__ at the end
const componentResults = results
  .filter((r) => r.name !== '__all__')
  .sort((a, b) => b.gzippedBytes - a.gzippedBytes)
const allResult = results.find((r) => r.name === '__all__')

// Print markdown table
console.log('## Component Bundle Sizes')
console.log('')
console.log('Bundled with esbuild (minified, lit externalized).')
console.log('')
console.log('| Component | Raw | Gzipped | Dependencies | Flag |')
console.log('|-----------|-----|---------|--------------|------|')

for (const r of componentResults) {
  const flag = r.error ? 'ERROR' : r.overThreshold ? '> 5KB' : ''
  const deps = r.deps.length > 0 ? r.deps.join(', ') : '-'
  console.log(
    `| ${r.name} | ${r.rawKB} kB | ${r.gzippedKB} kB | ${deps} | ${flag} |`,
  )
}

if (allResult) {
  console.log('|-----------|-----|---------|--------------|------|')
  console.log(
    `| **TOTAL (all)** | **${allResult.rawKB} kB** | **${allResult.gzippedKB} kB** | - | ${allResult.overThreshold ? '> 5KB' : ''} |`,
  )
}

// Print flagged components
const flagged = componentResults.filter((r) => r.overThreshold)
if (flagged.length > 0) {
  console.log('')
  console.log(`## Components Exceeding ${GZIP_THRESHOLD_KB} KB Gzipped`)
  console.log('')
  for (const r of flagged) {
    console.log(`- **${r.name}**: ${r.gzippedKB} kB gzipped`)
    if (r.internalDeps.length > 0) {
      console.log(`  - Internal deps: ${r.internalDeps.join(', ')}`)
    }
  }
}

// Print internal dependency map
console.log('')
console.log('## Internal Component Dependencies')
console.log('')
for (const r of componentResults) {
  if (r.internalDeps.length > 0) {
    console.log(`- **${r.name}** depends on: ${r.internalDeps.join(', ')}`)
  }
}

const errors = componentResults.filter((r) => r.error)
if (errors.length > 0) {
  console.log('')
  console.log('## Errors')
  console.log('')
  for (const r of errors) {
    console.log(`- **${r.name}**: ${r.error}`)
  }
}

console.log('')
console.log(`Analysis complete: ${componentResults.length} components measured.`)
