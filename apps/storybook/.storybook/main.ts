import type { StorybookConfig } from '@storybook/web-components-vite'
import { mergeConfig } from 'vite'

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.ts'],

  framework: {
    name: '@storybook/web-components-vite',
    options: {},
  },

  addons: ['@storybook/addon-essentials', '@storybook/addon-a11y'],

  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
  },

  docs: {
    defaultName: 'Docs',
  },

  typescript: {
    reactDocgen: false,
  },

  viteFinal(config) {
    return mergeConfig(config, {
      optimizeDeps: {
        include: [
          'lit',
          'lit/decorators.js',
          'lit/directives/class-map.js',
          'lit/directives/style-map.js',
          'lit/directives/if-defined.js',
          'lit/directives/unsafe-svg.js',
        ],
        exclude: [
          '@systema/components',
          '@systema/icons',
          '@systema/css',
          '@systema/core',
          '@systema/tokens',
        ],
      },
    })
  },
}

export default config
