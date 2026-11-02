import type { Preview } from '@storybook/web-components'
import { setCustomElementsManifest } from '@storybook/web-components'
import customElements from '../../../packages/components/custom-elements.json'
import '@systema/css'
import { registerAllIcons } from '@systema/icons'

registerAllIcons()
setCustomElementsManifest(customElements)

const preview: Preview = {
  tags: ['autodocs'],

  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'LTR' },
          { value: 'rtl', title: 'RTL' },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    theme: 'light',
    direction: 'ltr',
  },

  decorators: [
    (story, context) => {
      const theme = context.globals.theme || 'light'
      const dir = context.globals.direction || 'ltr'
      document.documentElement.setAttribute('data-theme', theme)
      document.documentElement.setAttribute('dir', dir)
      return story()
    },
  ],

  parameters: {
    controls: {
      expanded: true,
      sort: 'requiredFirst',
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    backgrounds: {
      options: {
        light: { name: 'Light', value: '#ffffff' },
        dark: { name: 'Dark', value: '#1a1a2e' },
        neutral: { name: 'Neutral', value: '#f5f5f5' },
      },
    },

    layout: 'centered',

    viewport: {
      viewports: {
        mobile: { name: 'Mobile', styles: { width: '375px', height: '667px' } },
        tablet: { name: 'Tablet', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop', styles: { width: '1280px', height: '800px' } },
        wide: { name: 'Wide', styles: { width: '1536px', height: '960px' } },
      },
    },
  },
}

export default preview
