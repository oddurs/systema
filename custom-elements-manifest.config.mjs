import { litPlugin } from '@custom-elements-manifest/analyzer/src/features/framework-plugins/lit/lit.js'

export default {
  globs: [
    'packages/components/src/**/!(*test|*stories|*styles).ts',
    'packages/icons/src/icon.ts',
  ],
  exclude: ['**/*.test.ts', '**/*.stories.ts', '**/*.styles.ts'],
  outdir: 'packages/components/',
  litelement: true,
  plugins: [...litPlugin()],
}
