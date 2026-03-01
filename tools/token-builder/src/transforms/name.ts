/**
 * Custom Style Dictionary name transform.
 *
 * Converts DTCG token paths to CSS custom property names with tier-based prefixes:
 * - primitive.* -> --prim-{category}-{name}
 * - semantic.*  -> --sys-{category}-{name}
 * - component.* -> --sys-{component}-{property}
 */
import StyleDictionary from 'style-dictionary';
import type { TransformedToken } from 'style-dictionary/types';

export const TRANSFORM_NAME = 'name/kebab-prefix';

StyleDictionary.registerTransform({
  name: TRANSFORM_NAME,
  type: 'name',
  transform: (token: TransformedToken): string => {
    const path = token.path;
    // path[0] is tier: "primitive", "semantic", "component"
    const tier = path[0];
    const prefix = tier === 'primitive' ? 'prim' : 'sys';
    return `${prefix}-${path.slice(1).join('-')}`;
  },
});
