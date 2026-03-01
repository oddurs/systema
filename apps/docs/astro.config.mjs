import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

export default defineConfig({
  integrations: [
    starlight({
      title: 'Systema',
      tagline:
        'Bleeding-edge Web Components. OKLCH color. W3C design tokens.',
      social: {
        github: 'https://github.com/user/systema',
      },
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Getting Started',
          autogenerate: { directory: 'getting-started' },
        },
        {
          label: 'Foundations',
          autogenerate: { directory: 'foundations' },
        },
        {
          label: 'Components',
          items: [
            {
              label: 'Form',
              autogenerate: { directory: 'components/form' },
            },
            {
              label: 'Overlay & Navigation',
              autogenerate: { directory: 'components/overlay' },
            },
            {
              label: 'Data Display',
              autogenerate: { directory: 'components/data-display' },
            },
            {
              label: 'Layout',
              autogenerate: { directory: 'components/layout' },
            },
            {
              label: 'Feedback',
              autogenerate: { directory: 'components/feedback' },
            },
            {
              label: 'Navigation',
              autogenerate: { directory: 'components/navigation' },
            },
          ],
        },
        {
          label: 'Patterns',
          autogenerate: { directory: 'patterns' },
        },
        {
          label: 'Theming',
          autogenerate: { directory: 'theming' },
        },
        {
          label: 'API Reference',
          autogenerate: { directory: 'api' },
        },
      ],
    }),
  ],
})
