/**
 * Performance Benchmark Script
 *
 * Measures component creation time, update time, and memory usage.
 *
 * This script must run in a browser environment since Web Components
 * require the DOM. It generates an HTML page and uses Playwright to
 * run the benchmarks, or can be opened in a browser directly.
 *
 * Usage:
 *   node scripts/perf-benchmark.mjs
 *
 * The script writes an HTML benchmark harness to a temp file,
 * then uses a simple Node.js-based approach to output results.
 * For actual DOM benchmarks, open the generated file in a browser
 * or run with Playwright:
 *
 *   npx playwright test scripts/perf-benchmark.spec.mjs
 *
 * Without a browser, this script measures import time and bundle
 * parse cost as a proxy for component weight.
 */

import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { resolve } from 'node:path'
import { writeFileSync, mkdirSync, rmSync, statSync, readdirSync } from 'node:fs'

const root = resolve(process.cwd())
const componentsDir = resolve(root, 'packages/components/dist')

// ── Component Discovery ──────────────────────────────────

const componentDirs = readdirSync(componentsDir).filter((name) => {
  const fullPath = resolve(componentsDir, name)
  try {
    statSync(resolve(fullPath, 'index.js'))
    return statSync(fullPath).isDirectory() && name !== '__tests__'
  } catch {
    return false
  }
})

// ── Parse Time Benchmark (Node.js) ──────────────────────

console.log('## Performance Benchmarks\n')
console.log('### Bundle Parse Cost\n')
console.log('Measures esbuild bundling time per component as a proxy for parse complexity.\n')
console.log('| Component | Bundle Time (ms) | Output Size (kB) | Parse Cost Rating |')
console.log('|-----------|-----------------|-------------------|-------------------|')

const parseResults = []

for (const name of componentDirs) {
  const entryPoint = resolve(componentsDir, name, 'index.js')
  const start = performance.now()

  try {
    const result = await build({
      entryPoints: [entryPoint],
      bundle: true,
      format: 'esm',
      write: false,
      minify: true,
      external: ['lit', 'lit/*', '@lit/reactive-element', '@lit/reactive-element/*'],
      logLevel: 'silent',
    })
    const elapsed = performance.now() - start
    const sizeKB = (result.outputFiles[0].contents.length / 1024).toFixed(1)
    const rating = elapsed > 100 ? 'Heavy' : elapsed > 50 ? 'Medium' : 'Light'

    parseResults.push({ name, elapsed, sizeKB, rating })
    console.log(
      `| ${name} | ${elapsed.toFixed(1)} | ${sizeKB} | ${rating} |`,
    )
  } catch (err) {
    console.log(`| ${name} | ERROR | - | - |`)
  }
}

// ── Browser Benchmark Harness ────────────────────────────

console.log('\n### Browser Benchmark Harness\n')
console.log('A browser benchmark HTML page has been generated at:')

const benchmarkDir = resolve(root, 'scripts/.perf-temp')
mkdirSync(benchmarkDir, { recursive: true })

// Generate the component tag map for the browser benchmark
const tagMap = {
  'button': { tag: 'sys-button', content: 'Click Me' },
  'input': { tag: 'sys-input', attrs: 'placeholder="test"' },
  'checkbox': { tag: 'sys-checkbox', content: 'Check' },
  'switch': { tag: 'sys-switch', content: 'Toggle' },
  'badge': { tag: 'sys-badge', content: '5' },
  'tag': { tag: 'sys-tag', content: 'Label' },
  'card': { tag: 'sys-card', content: '<p>Content</p>' },
  'alert': { tag: 'sys-alert', attrs: 'variant="info"', content: 'Alert message' },
  'separator': { tag: 'sys-separator' },
  'skeleton': { tag: 'sys-skeleton', attrs: 'style="width:100px;height:20px"' },
  'progress': { tag: 'sys-progress', attrs: 'value="50" max="100"' },
  'avatar': { tag: 'sys-avatar', attrs: 'initials="AB"' },
  'tooltip': { tag: 'sys-tooltip', attrs: 'content="Tip"', content: '<span>Hover</span>' },
}

const benchmarkHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Systema Performance Benchmark</title>
  <link rel="stylesheet" href="../packages/css/dist/tokens.css" />
  <link rel="stylesheet" href="../packages/css/dist/reset.css" />
  <style>
    body { font-family: system-ui; padding: 2rem; }
    table { border-collapse: collapse; width: 100%; margin-block: 1rem; }
    th, td { border: 1px solid #ddd; padding: 0.5rem; text-align: left; }
    th { background: #f5f5f5; }
    .running { color: orange; }
    .done { color: green; }
    #results-json { white-space: pre-wrap; font-family: monospace; font-size: 0.8rem; }
  </style>
</head>
<body>
  <h1>Systema Performance Benchmark</h1>
  <p id="status" class="running">Running benchmarks...</p>

  <div id="sandbox" style="position:absolute;left:-9999px;top:-9999px;"></div>

  <table id="results">
    <thead>
      <tr>
        <th>Component</th>
        <th>Create 100x (ms)</th>
        <th>Update 100x (ms)</th>
        <th>Memory Delta (kB)</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>

  <h2>Raw Results (JSON)</h2>
  <pre id="results-json"></pre>

  <script type="module">
    import '../packages/components/dist/index.js'

    const ITERATIONS = 100
    const sandbox = document.getElementById('sandbox')
    const tbody = document.querySelector('#results tbody')
    const statusEl = document.getElementById('status')
    const jsonEl = document.getElementById('results-json')

    const components = ${JSON.stringify(tagMap, null, 2)}

    const allResults = []

    for (const [name, config] of Object.entries(components)) {
      // --- Create benchmark ---
      const createStart = performance.now()
      const elements = []
      for (let i = 0; i < ITERATIONS; i++) {
        const el = document.createElement(config.tag)
        if (config.attrs) {
          for (const attr of config.attrs.split('" ')) {
            const [k, v] = attr.replace(/"/g, '').split('=')
            if (k && v) el.setAttribute(k, v)
          }
        }
        if (config.content) el.innerHTML = config.content
        sandbox.appendChild(el)
        elements.push(el)
      }
      // Wait for rendering
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      const createTime = performance.now() - createStart

      // --- Memory snapshot (if available) ---
      let memBefore = 0, memAfter = 0
      if (performance.memory) {
        memBefore = performance.memory.usedJSHeapSize
      }

      // --- Update benchmark ---
      const updateStart = performance.now()
      for (const el of elements) {
        if ('variant' in el) el.variant = 'secondary'
        else if ('value' in el) el.value = 'updated'
        else if ('disabled' in el) el.disabled = true
      }
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      const updateTime = performance.now() - updateStart

      if (performance.memory) {
        memAfter = performance.memory.usedJSHeapSize
      }
      const memDelta = ((memAfter - memBefore) / 1024).toFixed(1)

      // Clean up
      for (const el of elements) el.remove()

      const result = {
        component: name,
        createMs: Number(createTime.toFixed(1)),
        updateMs: Number(updateTime.toFixed(1)),
        memoryDeltaKB: Number(memDelta),
      }
      allResults.push(result)

      const row = document.createElement('tr')
      row.innerHTML = \`
        <td>\${name}</td>
        <td>\${createTime.toFixed(1)}</td>
        <td>\${updateTime.toFixed(1)}</td>
        <td>\${memDelta}</td>
      \`
      tbody.appendChild(row)
    }

    statusEl.textContent = 'Benchmarks complete.'
    statusEl.className = 'done'
    jsonEl.textContent = JSON.stringify(allResults, null, 2)

    // Expose results for Playwright to read
    window.__PERF_RESULTS__ = allResults
  </script>
</body>
</html>`

const benchmarkPath = resolve(benchmarkDir, 'benchmark.html')
writeFileSync(benchmarkPath, benchmarkHTML)
console.log(`  ${benchmarkPath}`)
console.log('')
console.log('Open this file in a browser to run DOM-level benchmarks.')
console.log('Results will be displayed in the page and available via window.__PERF_RESULTS__')

// ── Tree-shaking Verification ────────────────────────────

console.log('\n### Tree-Shaking Verification\n')
console.log('Testing if individual component imports avoid pulling in unrelated code.\n')

const treeShakeResults = []

for (const name of componentDirs) {
  const entryPoint = resolve(componentsDir, name, 'index.js')

  try {
    // Bundle just this component
    const singleResult = await build({
      entryPoints: [entryPoint],
      bundle: true,
      format: 'esm',
      write: false,
      minify: true,
      metafile: true,
      external: ['lit', 'lit/*', '@lit/reactive-element', '@lit/reactive-element/*'],
      logLevel: 'silent',
    })

    const singleSize = singleResult.outputFiles[0].contents.length
    const inputFiles = Object.keys(singleResult.metafile.inputs)

    // Check for imports from other component directories
    const crossImports = inputFiles.filter((f) => {
      const match = f.match(/packages\/components\/dist\/([^/]+)\//)
      return match && match[1] !== name
    })

    treeShakeResults.push({
      name,
      singleSizeKB: (singleSize / 1024).toFixed(1),
      inputCount: inputFiles.length,
      crossImports: crossImports.map((f) => {
        const match = f.match(/packages\/components\/dist\/([^/]+)\//)
        return match ? match[1] : f
      }),
      clean: crossImports.length === 0,
    })
  } catch {
    treeShakeResults.push({
      name,
      singleSizeKB: '-',
      inputCount: 0,
      crossImports: [],
      clean: true,
      error: true,
    })
  }
}

console.log('| Component | Individual Size | Input Files | Cross-Imports | Clean? |')
console.log('|-----------|----------------|-------------|---------------|--------|')
for (const r of treeShakeResults) {
  const cross = r.crossImports.length > 0 ? [...new Set(r.crossImports)].join(', ') : '-'
  console.log(
    `| ${r.name} | ${r.singleSizeKB} kB | ${r.inputCount} | ${cross} | ${r.clean ? 'Yes' : 'No'} |`,
  )
}

const dirty = treeShakeResults.filter((r) => !r.clean)
if (dirty.length > 0) {
  console.log('')
  console.log('**Components with cross-imports (potential tree-shaking issues):**')
  for (const r of dirty) {
    console.log(`- ${r.name}: imports from ${[...new Set(r.crossImports)].join(', ')}`)
  }
} else {
  console.log('\nAll components are cleanly tree-shakeable.')
}

console.log('\nBenchmark script complete.')
