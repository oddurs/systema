# @systema/figma-sync

Reads Systema's W3C DTCG design tokens and transforms them into Figma Variables API format, converting OKLCH colors to sRGB hex for Figma compatibility.

## Overview

Systema uses a **code-first** token architecture. This tool is a one-way sync: tokens defined in `packages/tokens/src/` are the single source of truth, and this script outputs `figma-variables.json` which can be imported into Figma via the Variables REST API or a Figma plugin.

## How It Works

1. Reads all `*.tokens.json` files from `packages/tokens/src/`
2. Flattens nested DTCG token groups into a flat map
3. Resolves `{reference.path}` aliases
4. Converts OKLCH color values to sRGB hex (gamut-clamped)
5. Groups tokens into Figma collections: **Primitive** and **Semantic**
6. Outputs `figma-variables.json`

## Usage

```bash
# From the repo root
pnpm --filter @systema/figma-sync sync

# Dry run — prints a preview without writing any files
pnpm --filter @systema/figma-sync sync:dry

# Custom output path
tsx tools/figma-sync/src/index.ts --output ./my-figma-vars.json
```

## Output Format

```json
{
  "version": "1.0.0",
  "collections": [
    {
      "name": "Primitive",
      "modes": ["Default"],
      "variables": [
        {
          "name": "primitive/color/blue/500",
          "type": "COLOR",
          "value": { "r": 0.22, "g": 0.47, "b": 0.87, "a": 1 },
          "originalValue": "oklch(0.58 0.16 250)"
        }
      ]
    },
    {
      "name": "Semantic",
      "modes": ["Default"],
      "variables": [
        {
          "name": "semantic/color/primary/default",
          "type": "COLOR",
          "value": { "r": 0.22, "g": 0.47, "b": 0.87, "a": 1 }
        }
      ]
    }
  ]
}
```

Variable names use `/` as separators, which Figma renders as nested groups in the Variables panel.

## Color Conversion

Systema uses the **OKLCH** color space for perceptual uniformity. Figma's Variables API requires sRGB colors in `{ r, g, b, a }` format with values between 0 and 1.

The conversion pipeline:

```
OKLCH → OKLab → XYZ-D65 → linear sRGB → gamma-encoded sRGB → Figma { r, g, b, a }
```

Colors outside the sRGB gamut are clamped. The original OKLCH value is preserved in the `originalValue` field for reference.

## Importing into Figma

The generated `figma-variables.json` is not directly importable via the Figma UI. To import:

1. **Figma Variables REST API** — use the Figma API `POST /v1/files/:file_key/variables` endpoint with an access token. See the [Figma API docs](https://www.figma.com/developers/api#variables).

2. **Figma Plugin** — write a small plugin that reads `figma-variables.json` and calls `figma.variables.createVariable(...)`. The output format mirrors the Figma plugin API types.

## Token Collections

| Collection | Description |
|---|---|
| `Primitive` | Raw scale values — colors, spacing, radii, type scales |
| `Semantic` | Semantic aliases — primary, danger, surface, border, etc. |

## Development

```bash
# Install dependencies
pnpm install

# Type-check
pnpm typecheck

# Run a dry sync
pnpm sync:dry
```
