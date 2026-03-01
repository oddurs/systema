/**
 * @systema/figma-sync
 *
 * Reads DTCG design tokens from packages/tokens/src/ and transforms them
 * into Figma Variables API format, converting OKLCH colors to sRGB hex.
 *
 * Usage:
 *   tsx src/index.ts [--dry-run] [--output <path>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '../../../')
const TOKENS_DIR = path.join(REPO_ROOT, 'packages/tokens/src')
const DEFAULT_OUTPUT = path.join(REPO_ROOT, 'figma-variables.json')

// ---------------------------------------------------------------------------
// DTCG types
// ---------------------------------------------------------------------------

interface DTCGToken {
  $value: string | number | string[]
  $type?: string
  $description?: string
}

interface DTCGGroup {
  $type?: string
  [key: string]: DTCGToken | DTCGGroup | string | undefined
}

// ---------------------------------------------------------------------------
// Figma Variables API types (local representation)
// ---------------------------------------------------------------------------

type FigmaVariableType = 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'

interface FigmaVariable {
  name: string
  type: FigmaVariableType
  value: FigmaColor | number | string | boolean
  description?: string
  /** Original OKLCH string, preserved for reference */
  originalValue?: string
}

interface FigmaColor {
  r: number
  g: number
  b: number
  a: number
}

interface FigmaCollection {
  name: string
  modes: string[]
  variables: FigmaVariable[]
}

interface FigmaVariablesOutput {
  version: string
  collections: FigmaCollection[]
}

// ---------------------------------------------------------------------------
// OKLCH → sRGB conversion
// ---------------------------------------------------------------------------

/**
 * Parse an oklch() CSS string and return [L, C, H].
 * Handles both "oklch(0.58 0.16 250)" and "oklch(58% 0.16 250)" forms.
 */
function parseOklch(value: string): [number, number, number] | null {
  const match = value
    .toLowerCase()
    .trim()
    .match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/)
  if (!match) return null
  let L = parseFloat(match[1]!)
  if (match[1]!.includes('%')) L /= 100
  const C = parseFloat(match[2]!)
  const H = parseFloat(match[3]!)
  return [L, C, H]
}

/** Clamp a value between min and max */
function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v))
}

/**
 * Convert OKLCH to linear sRGB [r, g, b] (all in 0–1 range).
 * Implements the CSS Color 4 conversion pipeline:
 *   OKLCH → OKLab → XYZ-D65 → linear sRGB
 */
function oklchToLinearSRGB(L: number, C: number, H: number): [number, number, number] {
  // OKLCH → OKLab
  const hRad = (H * Math.PI) / 180
  const a = C * Math.cos(hRad)
  const b = C * Math.sin(hRad)

  // OKLab → LMS (cube)
  const lCube = L + 0.3963377774 * a + 0.2158037573 * b
  const mCube = L - 0.1055613458 * a - 0.0638541728 * b
  const sCube = L - 0.0894841775 * a - 1.2914855480 * b

  const l = lCube ** 3
  const m = mCube ** 3
  const s = sCube ** 3

  // LMS → linear sRGB (OKLab D65 matrix)
  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  const bv = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s

  return [r, g, bv]
}

/** Linear sRGB component → gamma-encoded sRGB (0–255) */
function linearToGamma(c: number): number {
  const clamped = clamp(c)
  const encoded =
    clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055
  return Math.round(encoded * 255)
}

function toHex2(n: number): string {
  return n.toString(16).padStart(2, '0')
}

/**
 * Convert an oklch() string to sRGB hex (#rrggbb).
 * Colors outside the sRGB gamut are clamped.
 */
function oklchToHex(oklchString: string): string | null {
  if (oklchString === 'oklch(1 0 0)') return '#ffffff'
  if (oklchString === 'oklch(0 0 0)') return '#000000'

  const parsed = parseOklch(oklchString)
  if (!parsed) return null

  const [L, C, H] = parsed
  const [lr, lg, lb] = oklchToLinearSRGB(L, C, H)
  const r = linearToGamma(lr)
  const g = linearToGamma(lg)
  const b = linearToGamma(lb)

  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`
}

function hexToFigmaColor(hex: string): FigmaColor {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  return { r, g, b, a: 1 }
}

// ---------------------------------------------------------------------------
// Token resolution (resolve {path.to.token} references)
// ---------------------------------------------------------------------------

type FlatTokenMap = Map<string, DTCGToken>

/** Flatten a nested DTCG JSON tree to a map of "dot.path" → token */
function flattenTokens(
  node: DTCGGroup,
  prefix: string,
  result: FlatTokenMap,
  inheritedType?: string,
): void {
  const nodeType = (node.$type as string | undefined) ?? inheritedType
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('$')) continue
    const fullKey = prefix ? `${prefix}.${key}` : key
    const child = value as DTCGToken | DTCGGroup
    if (child && typeof child === 'object' && '$value' in child) {
      result.set(fullKey, { ...child, $type: child.$type ?? nodeType } as DTCGToken)
    } else if (child && typeof child === 'object') {
      flattenTokens(child as DTCGGroup, fullKey, result, nodeType)
    }
  }
}

/** Resolve a reference like "{primitive.color.blue.500}" → DTCGToken */
function resolveRef(ref: string, allTokens: FlatTokenMap): string | number | null {
  const match = ref.match(/^\{(.+)\}$/)
  if (!match) return null
  const path = match[1]!
  const token = allTokens.get(path)
  if (!token) return null
  const rawValue = token.$value
  if (typeof rawValue === 'string' && rawValue.startsWith('{')) {
    return resolveRef(rawValue, allTokens)
  }
  return rawValue as string | number
}

function resolveValue(
  value: string | number | string[],
  allTokens: FlatTokenMap,
): string | number | string[] {
  if (typeof value === 'string' && value.startsWith('{')) {
    const resolved = resolveRef(value, allTokens)
    if (resolved !== null) return resolved
  }
  return value
}

// ---------------------------------------------------------------------------
// Token → Figma variable mapping
// ---------------------------------------------------------------------------

function inferType(token: DTCGToken, resolvedValue: string | number | string[]): FigmaVariableType {
  const t = token.$type
  if (t === 'color') return 'COLOR'
  if (t === 'fontWeight' || t === 'number') return 'FLOAT'
  if (t === 'dimension' || t === 'duration') return 'STRING'
  if (t === 'fontFamily') return 'STRING'
  if (typeof resolvedValue === 'number') return 'FLOAT'
  return 'STRING'
}

function buildFigmaVariable(
  name: string,
  token: DTCGToken,
  allTokens: FlatTokenMap,
): FigmaVariable | null {
  const resolvedValue = resolveValue(token.$value, allTokens)
  const type = inferType(token, resolvedValue)

  if (type === 'COLOR') {
    const colorStr = typeof resolvedValue === 'string' ? resolvedValue : String(resolvedValue)
    const hex = oklchToHex(colorStr)
    if (!hex) {
      console.warn(`  [warn] Could not convert color: ${colorStr} (token: ${name})`)
      return null
    }
    return {
      name,
      type: 'COLOR',
      value: hexToFigmaColor(hex),
      description: token.$description,
      originalValue: colorStr,
    }
  }

  if (type === 'FLOAT') {
    return {
      name,
      type: 'FLOAT',
      value: typeof resolvedValue === 'number' ? resolvedValue : parseFloat(String(resolvedValue)),
      description: token.$description,
    }
  }

  // STRING — arrays become comma-joined (font families)
  const strValue = Array.isArray(resolvedValue) ? resolvedValue.join(', ') : String(resolvedValue)
  return {
    name,
    type: 'STRING',
    value: strValue,
    description: token.$description,
  }
}

// ---------------------------------------------------------------------------
// File loading
// ---------------------------------------------------------------------------

function loadJsonFile(filePath: string): DTCGGroup {
  const raw = fs.readFileSync(filePath, 'utf-8')
  return JSON.parse(raw) as DTCGGroup
}

function loadAllTokens(tokensDir: string): FlatTokenMap {
  const allTokens: FlatTokenMap = new Map()

  function loadDir(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        loadDir(fullPath)
      } else if (entry.name.endsWith('.tokens.json')) {
        const data = loadJsonFile(fullPath)
        flattenTokens(data, '', allTokens)
      }
    }
  }

  loadDir(tokensDir)
  return allTokens
}

// ---------------------------------------------------------------------------
// Collection grouping — primitive vs semantic
// ---------------------------------------------------------------------------

function buildCollections(allTokens: FlatTokenMap): FigmaCollection[] {
  const primitive: FigmaVariable[] = []
  const semantic: FigmaVariable[] = []

  for (const [key, token] of allTokens) {
    const variable = buildFigmaVariable(key, token, allTokens)
    if (!variable) continue
    // Use "/" as Figma path separator (creates nested groups in the UI)
    variable.name = key.replace(/\./g, '/')
    if (key.startsWith('primitive.')) {
      primitive.push(variable)
    } else if (key.startsWith('semantic.')) {
      semantic.push(variable)
    } else {
      primitive.push(variable)
    }
  }

  return [
    {
      name: 'Primitive',
      modes: ['Default'],
      variables: primitive,
    },
    {
      name: 'Semantic',
      modes: ['Default'],
      variables: semantic,
    },
  ]
}

// ---------------------------------------------------------------------------
// CLI entrypoint
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]): { dryRun: boolean; output: string } {
  const dryRun = argv.includes('--dry-run')
  const outputIdx = argv.indexOf('--output')
  const output = outputIdx !== -1 && argv[outputIdx + 1] ? argv[outputIdx + 1]! : DEFAULT_OUTPUT
  return { dryRun, output }
}

function main() {
  const { dryRun, output } = parseArgs(process.argv.slice(2))

  console.log('Systema Figma Token Sync')
  console.log('========================')
  console.log(`Tokens dir : ${TOKENS_DIR}`)
  console.log(`Output     : ${output}`)
  console.log(`Dry run    : ${dryRun}`)
  console.log('')

  if (!fs.existsSync(TOKENS_DIR)) {
    console.error(`Error: tokens directory not found: ${TOKENS_DIR}`)
    process.exit(1)
  }

  console.log('Loading tokens...')
  const allTokens = loadAllTokens(TOKENS_DIR)
  console.log(`  Found ${allTokens.size} tokens`)

  console.log('Building Figma collections...')
  const collections = buildCollections(allTokens)

  const totalVars = collections.reduce((sum, c) => sum + c.variables.length, 0)
  for (const col of collections) {
    console.log(`  ${col.name}: ${col.variables.length} variables`)
  }
  console.log(`  Total: ${totalVars} variables`)

  const figmaOutput: FigmaVariablesOutput = {
    version: '1.0.0',
    collections,
  }

  if (dryRun) {
    console.log('\nDry run — no file written.')
    console.log('\nSample output (first 3 variables of each collection):')
    for (const col of collections) {
      console.log(`\n[${col.name}]`)
      col.variables.slice(0, 3).forEach((v) => {
        console.log(`  ${v.name}: ${JSON.stringify(v.value)}`)
      })
    }
    return
  }

  const outputDir = path.dirname(output)
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }

  fs.writeFileSync(output, JSON.stringify(figmaOutput, null, 2), 'utf-8')
  console.log(`\nWrote ${output}`)
}

main()
