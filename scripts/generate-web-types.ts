/**
 * Transforms custom-elements.json (CEM) into JetBrains web-types format.
 * Output: packages/components/web-types.json
 *
 * @see https://plugins.jetbrains.com/docs/intellij/websymbols-web-types.html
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
}

interface CemMember {
  kind: string
  name: string
  description?: string
  type?: { text: string }
  default?: string
  privacy?: string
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

interface WebTypesAttribute {
  name: string
  description?: string
  value?: { type: string; default?: string }
}

interface WebTypesSlot {
  name: string
  description?: string
}

interface WebTypesEvent {
  name: string
  description?: string
}

interface WebTypesCssPart {
  name: string
  description?: string
}

interface WebTypesCssProperty {
  name: string
  description?: string
  default?: string
}

interface WebTypesElement {
  name: string
  description?: string
  'doc-url'?: string
  attributes?: WebTypesAttribute[]
  slots?: WebTypesSlot[]
  events?: WebTypesEvent[]
  'css-parts'?: WebTypesCssPart[]
  'css-properties'?: WebTypesCssProperty[]
}

interface WebTypes {
  $schema: string
  framework: string
  name: string
  version: string
  'js-types-syntax': string
  'description-markup': string
  contributions: {
    html: {
      elements: WebTypesElement[]
    }
  }
}

const cemPath = resolve(root, 'packages/components/custom-elements.json')
const pkgPath = resolve(root, 'packages/components/package.json')

const cem: Cem = JSON.parse(readFileSync(cemPath, 'utf-8'))
const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))

const elements: WebTypesElement[] = []

for (const mod of cem.modules) {
  for (const decl of mod.declarations ?? []) {
    if (!decl.tagName) continue

    const element: WebTypesElement = {
      name: decl.tagName,
      description: decl.description,
    }

    // Attributes
    if (decl.attributes?.length) {
      element.attributes = decl.attributes.map((attr) => {
        const wtAttr: WebTypesAttribute = {
          name: attr.name,
          description: attr.description,
        }
        if (attr.type?.text) {
          wtAttr.value = {
            type: attr.type.text,
            default: attr.default,
          }
        }
        return wtAttr
      })
    }

    // Slots
    if (decl.slots?.length) {
      element.slots = decl.slots.map((slot) => ({
        name: slot.name,
        description: slot.description,
      }))
    }

    // Events
    if (decl.events?.length) {
      element.events = decl.events.map((event) => ({
        name: event.name,
        description: event.description,
      }))
    }

    // CSS Parts
    if (decl.cssParts?.length) {
      element['css-parts'] = decl.cssParts.map((part) => ({
        name: part.name,
        description: part.description,
      }))
    }

    // CSS Properties
    if (decl.cssProperties?.length) {
      element['css-properties'] = decl.cssProperties.map((prop) => ({
        name: prop.name,
        description: prop.description,
        default: prop.default,
      }))
    }

    elements.push(element)
  }
}

const output: WebTypes = {
  $schema: 'https://json.schemastore.org/web-types.json',
  framework: 'lit',
  name: pkg.name,
  version: pkg.version,
  'js-types-syntax': 'typescript',
  'description-markup': 'markdown',
  contributions: {
    html: {
      elements,
    },
  },
}

const outPath = resolve(root, 'packages/components/web-types.json')
writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n')

console.log(
  `Generated web-types: ${elements.length} element(s) written to ${outPath}`,
)
