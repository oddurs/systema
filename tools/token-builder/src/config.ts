/**
 * Custom token build pipeline for Systema.
 *
 * Reads W3C DTCG .tokens.json source files and generates:
 * - CSS custom properties wrapped in @layer tokens
 * - @property registrations for animatable tokens
 *
 * This is a custom builder rather than pure Style Dictionary because SD4's
 * built-in transforms don't handle DTCG string-format $value properly for
 * all token types. The DTCG source files remain the single source of truth.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../..');
const TOKEN_SOURCE = path.join(ROOT, 'packages/tokens/src');
const BUILD_CSS = path.join(ROOT, 'packages/tokens/dist/css');
const BUILD_JS = path.join(ROOT, 'packages/tokens/dist/js');

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface TokenNode {
  $type?: string;
  $value?: unknown;
  [key: string]: unknown;
}

interface FlatToken {
  path: string[];
  name: string;
  $type: string;
  $value: unknown;
  rawValue: string;
  tier: 'primitive' | 'semantic' | 'component';
}

// ─────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────

/** Convert camelCase to kebab-case (e.g., "lineHeight" -> "line-height") */
function camelToKebab(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

// ─────────────────────────────────────────────
// JSON Reading
// ─────────────────────────────────────────────

function readTokenFiles(dir: string): TokenNode {
  const merged: TokenNode = {};
  const files = findTokenFiles(dir);

  for (const file of files) {
    const content = JSON.parse(fs.readFileSync(file, 'utf-8'));
    deepMerge(merged, content);
  }

  return merged;
}

function findTokenFiles(dir: string): string[] {
  const results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findTokenFiles(fullPath));
    } else if (entry.name.endsWith('.tokens.json')) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): void {
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object' &&
      !Array.isArray(target[key])
    ) {
      deepMerge(target[key] as Record<string, unknown>, source[key] as Record<string, unknown>);
    } else {
      target[key] = source[key];
    }
  }
}

// ─────────────────────────────────────────────
// Token Flattening
// ─────────────────────────────────────────────

function flattenTokens(obj: TokenNode, parentPath: string[] = [], inheritedType?: string): FlatToken[] {
  const tokens: FlatToken[] = [];
  const currentType = (obj.$type as string) ?? inheritedType;

  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$')) continue;

    const childPath = [...parentPath, key];
    const node = value as TokenNode;

    if (node.$value !== undefined) {
      // This is a leaf token
      const tokenType = (node.$type as string) ?? currentType ?? 'unknown';
      const tier = childPath[0] as 'primitive' | 'semantic' | 'component';
      const namePath = childPath.slice(1).map(camelToKebab);
      const prefix = tier === 'primitive' ? 'prim' : 'sys';
      const name = `${prefix}-${namePath.join('-')}`;

      tokens.push({
        path: childPath,
        name,
        $type: tokenType,
        $value: node.$value,
        rawValue: resolveValue(node.$value, tokenType),
        tier,
      });
    } else if (typeof node === 'object' && node !== null) {
      // Group node — recurse
      tokens.push(...flattenTokens(node, childPath, currentType));
    }
  }

  return tokens;
}

// ─────────────────────────────────────────────
// Value Resolution
// ─────────────────────────────────────────────

function resolveValue(value: unknown, type: string): string {
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return String(value);
  }
  if (Array.isArray(value)) {
    if (type === 'cubicBezier') {
      return `cubic-bezier(${value.join(', ')})`;
    }
    if (type === 'fontFamily') {
      return value
        .map((f: string) => {
          const genericFamilies = [
            'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy',
            'system-ui', 'ui-monospace', 'ui-sans-serif', 'ui-serif', 'ui-rounded',
          ];
          if (genericFamilies.includes(f)) return f;
          if (/^[a-zA-Z]+$/.test(f)) return f;
          return `'${f}'`;
        })
        .join(', ');
    }
    if (type === 'shadow') {
      return value.map((s: Record<string, string>) => shadowToString(s)).join(', ');
    }
    return String(value);
  }
  if (typeof value === 'object' && value !== null) {
    if (type === 'shadow') {
      return shadowToString(value as Record<string, string>);
    }
    // Typography composites — not outputting as single CSS value
    if (type === 'typography') {
      return '';
    }
    return String(value);
  }
  return String(value);
}

function shadowToString(s: Record<string, string>): string {
  const parts: string[] = [];
  if (s.offsetX) parts.push(String(s.offsetX));
  if (s.offsetY) parts.push(String(s.offsetY));
  if (s.blur) parts.push(String(s.blur));
  if (s.spread) parts.push(String(s.spread));
  if (s.color) parts.push(String(s.color));
  return parts.join(' ');
}

// ─────────────────────────────────────────────
// Reference Resolution
// ─────────────────────────────────────────────

function resolveReferences(tokens: FlatToken[], allTokensByPath: Map<string, FlatToken>): void {
  for (const token of tokens) {
    if (typeof token.$value === 'string' && token.$value.startsWith('{') && token.$value.endsWith('}')) {
      const refPath = token.$value.slice(1, -1).split('.');
      const referenced = allTokensByPath.get(refPath.join('.'));
      if (referenced) {
        // Output as var() reference
        token.rawValue = `var(--${referenced.name})`;
      }
    }
  }
}

// ─────────────────────────────────────────────
// CSS Generation
// ─────────────────────────────────────────────

function generateCSS(tokens: FlatToken[]): string {
  const lines: string[] = [];

  // Group by tier and category for readability
  let lastCategory = '';

  for (const token of tokens) {
    // Skip typography composites (they don't map to a single CSS property)
    if (token.$type === 'typography') continue;

    const category = token.path.slice(0, 2).join('.');
    if (category !== lastCategory) {
      if (lastCategory) lines.push('');
      lastCategory = category;
    }

    lines.push(`    --${token.name}: ${token.rawValue};`);
  }

  return `@layer tokens {\n  :root {\n${lines.join('\n')}\n  }\n}\n`;
}

function generatePropertyRegistrations(tokens: FlatToken[]): string {
  const registrations: string[] = [];

  for (const token of tokens) {
    const syntax = getSyntaxForType(token.$type);
    if (!syntax) continue;

    // For @property we need the resolved raw value, not var() references
    const initialValue = getInitialValue(token);
    if (!initialValue) continue;

    registrations.push(
      `@property --${token.name} {\n  syntax: '${syntax}';\n  inherits: true;\n  initial-value: ${initialValue};\n}`
    );
  }

  return registrations.join('\n\n') + '\n';
}

function getSyntaxForType(type: string): string | null {
  switch (type) {
    case 'color':
      return '<color>';
    case 'dimension':
      return '<length>';
    case 'duration':
      return '<time>';
    case 'number':
    case 'fontWeight':
      return '<number>';
    default:
      return null;
  }
}

function getInitialValue(token: FlatToken): string | null {
  // For reference tokens, we need the ultimate resolved value
  if (typeof token.$value === 'string' && token.$value.startsWith('{')) {
    return null; // Skip @property for alias tokens
  }
  const val = resolveValue(token.$value, token.$type);
  if (!val || val === 'undefined') return null;
  return val;
}

// ─────────────────────────────────────────────
// JS/TS Module Generation
// ─────────────────────────────────────────────

/** Convert kebab-case token name to camelCase JS key (e.g., "prim-color-blue-500" -> "primColorBlue500") */
function kebabToCamel(str: string): string {
  return str.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
}

function generateJSModule(tokens: FlatToken[]): string {
  const lines: string[] = [
    '// Auto-generated by @systema/token-builder — do not edit',
    '// Token CSS custom property names for programmatic access',
    '',
  ];

  // Export individual token name constants
  const primitiveLines: string[] = [];
  const semanticLines: string[] = [];

  for (const token of tokens) {
    if (token.$type === 'typography') continue;
    const jsKey = kebabToCamel(token.name);
    const line = `  ${jsKey}: '--${token.name}',`;
    if (token.tier === 'primitive') {
      primitiveLines.push(line);
    } else {
      semanticLines.push(line);
    }
  }

  lines.push('export const primitiveTokens = {');
  lines.push(...primitiveLines);
  lines.push('} as const;');
  lines.push('');
  lines.push('export const semanticTokens = {');
  lines.push(...semanticLines);
  lines.push('} as const;');
  lines.push('');
  lines.push('export const tokens = { ...primitiveTokens, ...semanticTokens } as const;');
  lines.push('');
  lines.push('export type TokenName = keyof typeof tokens;');
  lines.push('export type CSSCustomProperty = (typeof tokens)[TokenName];');
  lines.push('');

  return lines.join('\n');
}

function generateDTSModule(tokens: FlatToken[]): string {
  const lines: string[] = [
    '// Auto-generated by @systema/token-builder — do not edit',
    '',
  ];

  const primitiveLines: string[] = [];
  const semanticLines: string[] = [];

  for (const token of tokens) {
    if (token.$type === 'typography') continue;
    const jsKey = kebabToCamel(token.name);
    const line = `  readonly ${jsKey}: '--${token.name}';`;
    if (token.tier === 'primitive') {
      primitiveLines.push(line);
    } else {
      semanticLines.push(line);
    }
  }

  lines.push('export declare const primitiveTokens: {');
  lines.push(...primitiveLines);
  lines.push('};');
  lines.push('');
  lines.push('export declare const semanticTokens: {');
  lines.push(...semanticLines);
  lines.push('};');
  lines.push('');
  lines.push('export declare const tokens: typeof primitiveTokens & typeof semanticTokens;');
  lines.push('');
  lines.push('export type TokenName = keyof typeof tokens;');
  lines.push('export type CSSCustomProperty = (typeof tokens)[TokenName];');
  lines.push('');

  return lines.join('\n');
}

// ─────────────────────────────────────────────
// Build Entry Point
// ─────────────────────────────────────────────

export async function buildTokens(): Promise<void> {
  // Read all token files
  const tokenTree = readTokenFiles(TOKEN_SOURCE);

  // Flatten to a list of tokens
  const tokens = flattenTokens(tokenTree);

  // Build a path lookup map
  const pathMap = new Map<string, FlatToken>();
  for (const token of tokens) {
    pathMap.set(token.path.join('.'), token);
  }

  // Resolve references (semantic -> primitive)
  resolveReferences(tokens, pathMap);

  // Ensure output directories exist
  fs.mkdirSync(BUILD_CSS, { recursive: true });
  fs.mkdirSync(BUILD_JS, { recursive: true });

  // Generate CSS variables
  const css = generateCSS(tokens);
  const cssPath = path.join(BUILD_CSS, 'tokens.css');
  fs.writeFileSync(cssPath, css);
  console.log(`  -> ${cssPath}`);

  // Generate @property registrations
  const properties = generatePropertyRegistrations(tokens);
  const propPath = path.join(BUILD_CSS, 'properties.css');
  fs.writeFileSync(propPath, properties);
  console.log(`  -> ${propPath}`);

  // Generate JS module
  const jsModule = generateJSModule(tokens);
  const jsPath = path.join(BUILD_JS, 'tokens.js');
  fs.writeFileSync(jsPath, jsModule);
  console.log(`  -> ${jsPath}`);

  // Generate TypeScript declarations
  const dtsModule = generateDTSModule(tokens);
  const dtsPath = path.join(BUILD_JS, 'tokens.d.ts');
  fs.writeFileSync(dtsPath, dtsModule);
  console.log(`  -> ${dtsPath}`);
}
