/**
 * Custom Style Dictionary format: @property registrations for animatable tokens.
 *
 * Generates CSS @property rules for colors, dimensions, durations, and numbers
 * so browsers can interpolate/animate custom properties.
 */
import StyleDictionary from 'style-dictionary';
import type { TransformedToken, FormatFnArguments } from 'style-dictionary/types';

export const FORMAT_CSS_PROPERTY = 'css/property-registrations';

function getSyntax(type: string | undefined): string | null {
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

StyleDictionary.registerFormat({
  name: FORMAT_CSS_PROPERTY,
  format: ({ dictionary }: FormatFnArguments): string => {
    const registrations = dictionary.allTokens
      .filter((token: TransformedToken) => {
        const syntax = getSyntax(token.$type);
        return syntax !== null;
      })
      .map((token: TransformedToken) => {
        const syntax = getSyntax(token.$type)!;
        return `@property --${token.name} {\n  syntax: '${syntax}';\n  inherits: true;\n  initial-value: ${token.value};\n}`;
      });

    return registrations.join('\n\n') + '\n';
  },
});
