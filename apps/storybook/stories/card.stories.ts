import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Card',
  component: 'sys-card',
  argTypes: {
    variant: {
      control: 'select',
      options: ['elevated', 'outlined', 'filled', 'quiet'],
    },
    horizontal: { control: 'boolean' },
    selectable: { control: 'boolean' },
    selected: { control: 'boolean' },
    href: { control: 'text' },
  },
  args: {
    variant: 'elevated',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-card variant=${args.variant} style="max-inline-size: 300px;">
      <span slot="header">Getting started</span>
      <p>A flexible container for grouping related content and actions.</p>
    </sys-card>
  `,
}

export const Variants: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem;">
      <sys-card variant="elevated">
        <span slot="header">Elevated</span>
        <p>Subtle shadow for depth.</p>
      </sys-card>
      <sys-card variant="outlined">
        <span slot="header">Outlined</span>
        <p>Border for structure.</p>
      </sys-card>
      <sys-card variant="filled">
        <span slot="header">Filled</span>
        <p>Tinted background.</p>
      </sys-card>
      <sys-card variant="quiet">
        <span slot="header">Quiet</span>
        <p>No visual chrome.</p>
      </sys-card>
    </div>
  `,
}

export const WithMedia: Story = {
  render: () => html`
    <sys-card variant="elevated" style="max-inline-size: 300px;">
      <img
        slot="media"
        src="https://picsum.photos/seed/systema/600/340"
        alt="Sample"
        style="aspect-ratio: 16/9; object-fit: cover;"
      >
      <span slot="header">Mountain trail</span>
      <p>Media renders edge-to-edge above the content area.</p>
    </sys-card>
  `,
}

export const WithFooter: Story = {
  render: () => html`
    <sys-card variant="elevated" style="max-inline-size: 300px;">
      <span slot="header">Project update</span>
      <p>Phase 2 is complete. All tests passing, ready for review.</p>
      <div slot="footer" style="display: flex; gap: 0.5rem;">
        <sys-button variant="primary" size="sm">Review</sys-button>
        <sys-button variant="ghost" size="sm">Dismiss</sys-button>
      </div>
    </sys-card>
  `,
}

export const BodyOnly: Story = {
  render: () => html`
    <sys-card variant="outlined" style="max-inline-size: 300px;">
      <p>A card with just body content — no header or footer. Empty slots collapse automatically.</p>
    </sys-card>
  `,
}

export const LinkedCard: Story = {
  render: () => html`
    <sys-card
      variant="elevated"
      href="https://example.com"
      target="_blank"
      rel="noopener noreferrer"
      style="max-inline-size: 300px;"
    >
      <span slot="header">Documentation</span>
      <p>The entire card is clickable. Hover to see the lift effect.</p>
    </sys-card>
  `,
}

export const CardGrid: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem;">
      <sys-card variant="elevated">
        <img slot="media" src="https://picsum.photos/seed/a/400/220" alt="" style="aspect-ratio: 16/9; object-fit: cover;">
        <span slot="header">Alpine lakes</span>
        <p>Crystal clear water surrounded by peaks.</p>
        <div slot="footer">
          <sys-button variant="ghost" size="sm">Explore</sys-button>
        </div>
      </sys-card>
      <sys-card variant="elevated">
        <img slot="media" src="https://picsum.photos/seed/b/400/220" alt="" style="aspect-ratio: 16/9; object-fit: cover;">
        <span slot="header">Desert canyon</span>
        <p>Carved by water over millennia.</p>
        <div slot="footer">
          <sys-button variant="ghost" size="sm">Explore</sys-button>
        </div>
      </sys-card>
      <sys-card variant="elevated">
        <img slot="media" src="https://picsum.photos/seed/c/400/220" alt="" style="aspect-ratio: 16/9; object-fit: cover;">
        <span slot="header">Coastal cliffs</span>
        <p>Where earth meets the open sea.</p>
        <div slot="footer">
          <sys-button variant="ghost" size="sm">Explore</sys-button>
        </div>
      </sys-card>
    </div>
  `,
}

export const Horizontal: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.75rem; max-inline-size: 480px;">
      <sys-card variant="outlined" horizontal>
        <img
          slot="media"
          src="https://picsum.photos/seed/h1/200/200"
          alt=""
          style="aspect-ratio: 1; object-fit: cover; max-width: 120px;"
        >
        <span slot="header">Side-by-side layout</span>
        <p>Media and content sit next to each other.</p>
      </sys-card>
      <sys-card variant="outlined" horizontal>
        <img
          slot="media"
          src="https://picsum.photos/seed/h2/200/200"
          alt=""
          style="aspect-ratio: 1; object-fit: cover; max-width: 120px;"
        >
        <span slot="header">Compact listing</span>
        <p>Works well for feeds, search results, or dashboards.</p>
      </sys-card>
    </div>
  `,
}

export const Selectable: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 0.75rem;">
      <sys-card variant="outlined" selectable>
        <span slot="header">Starter</span>
        <p>For individuals and small projects.</p>
      </sys-card>
      <sys-card variant="outlined" selectable selected>
        <span slot="header">Pro</span>
        <p>Advanced tools for growing teams.</p>
      </sys-card>
      <sys-card variant="outlined" selectable>
        <span slot="header">Enterprise</span>
        <p>Full platform access and support.</p>
      </sys-card>
    </div>
  `,
}
