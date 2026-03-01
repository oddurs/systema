/**
 * Transforms custom-elements.json (CEM) into VS Code HTML custom data format.
 * Output: packages/components/vscode.html-custom-data.json
 *
 * @see https://github.com/nicolo-ribaudo/tc39-proposal-first-class-protocols
 * @see https://code.visualstudio.com/api/extension-guides/custom-data-extension
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

interface CemAttribute {
  name: string
  description?: string
  type?: { text: string }
  default?: string
  fieldName?: string
}

interface CemMember {
  kind: string
  name: string
  description?: string
  type?: { text: string }
  default?: string
  privacy?: string
  attribute?: string
}

interface CemSlot {
  name: string
  description?: string
}

interface CemEvent {
  name: string
  description?: string
  type?: { text: string }
}

interface CemCssPart {
  name: string
  description?: string
}

interface CemCssProperty {
  name: string
  description?: string
  default?: string
}

interface CemDeclaration {
  kind: string
  name: string
  tagName?: string
  description?: string
  attributes?: CemAttribute[]
  members?: CemMember[]
  slots?: CemSlot[]
  events?: CemEvent[]
  cssParts?: CemCssPart[]
  cssProperties?: CemCssProperty[]
}

interface CemModule {
  kind: string
  path: string
  declarations?: CemDeclaration[]
}

interface Cem {
  schemaVersion: string
  modules: CemModule[]
}

interface VSCodeAttribute {
  name: string
  description?: string
  values?: { name: string }[]
}

interface VSCodeTag {
  name: string
  description?: string
  attributes: VSCodeAttribute[]
  references?: { name: string; url: string }[]
}

interface VSCodeCustomData {
  version: 1.1
  tags: VSCodeTag[]
}

const cemPath = resolve(root, 'packages/components/custom-elements.json')
const cem: Cem = JSON.parse(readFileSync(cemPath, 'utf-8'))

const tags: VSCodeTag[] = []

for (const mod of cem.modules) {
  for (const decl of mod.declarations ?? []) {
    if (!decl.tagName) continue

    const attrs: VSCodeAttribute[] = []

    for (const attr of decl.attributes ?? []) {
      const vsAttr: VSCodeAttribute = {
        name: attr.name,
        description: attr.description,
      }

      // Provide value hints for union types (e.g. 'primary' | 'secondary')
      const typeText = attr.type?.text
      if (typeText && typeText.includes("'")) {
        const values = typeText
          .split('|')
          .map((v) => v.trim().replace(/^'|'$/g, ''))
          .filter(Boolean)
        if (values.length > 0) {
          vsAttr.values = values.map((name) => ({ name }))
        }
      }

      // Boolean attributes
      if (typeText === 'boolean') {
        vsAttr.values = [{ name: 'true' }, { name: 'false' }]
      }

      attrs.push(vsAttr)
    }

    tags.push({
      name: decl.tagName,
      description: decl.description,
      attributes: attrs,
    })
  }
}

const output: VSCodeCustomData = {
  version: 1.1,
  tags,
}

const outPath = resolve(root, 'packages/components/vscode.html-custom-data.json')
writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n')

console.log(
  `Generated VS Code custom data: ${tags.length} tag(s) written to ${outPath}`,
)
