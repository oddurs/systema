/**
 * Custom Style Dictionary format: CSS variables wrapped in @layer tokens.
 *
 * Outputs:
 * ```css
 * @layer tokens {
 *   :root {
 *     --sys-color-primary: oklch(0.58 0.16 250);
 *     ...
 *   }
 * }
 * ```
 */
import StyleDictionary from 'style-dictionary';
import type { TransformedToken, FormatFnArguments } from 'style-dictionary/types';

export const FORMAT_CSS_LAYER = 'css/variables-layered';

function formatTokenValue(token: TransformedToken): string {
  return `  --${token.name}: ${token.value};`;
}

StyleDictionary.registerFormat({
  name: FORMAT_CSS_LAYER,
  format: ({ dictionary }: FormatFnArguments): string => {
    const vars = dictionary.allTokens
      .map(formatTokenValue)
      .join('\n');

    return `@layer tokens {\n  :root {\n${vars}\n  }\n}\n`;
  },
});
