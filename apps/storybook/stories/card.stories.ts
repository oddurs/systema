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
      description: 'Visual style variant',
    },
    horizontal: {
      control: 'boolean',
      description: 'Horizontal card layout',
    },
    selectable: {
      control: 'boolean',
      description: 'Whether the card can be selected',
    },
    selected: {
      control: 'boolean',
      description: 'Whether the card is currently selected',
    },
    href: {
      control: 'text',
      description: 'URL to make the entire card clickable',
    },
    target: {
      control: 'text',
      description: 'Link target (e.g. _blank)',
    },
  },
  args: {
    variant: 'elevated',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-card variant=${args.variant} style="max-inline-size: 320px;">
      <h3 slot="header">Card Title</h3>
      <p>This is the default card with some body content. Cards are flexible containers for displaying grouped information.</p>
    </sys-card>
  `,
}

export const Elevated: Story = {
  render: () => html`
    <sys-card variant="elevated" style="max-inline-size: 320px;">
      <h3 slot="header">Elevated Card</h3>
      <p>This card uses a box-shadow to create depth and visual hierarchy.</p>
    </sys-card>
  `,
}

export const Outlined: Story = {
  render: () => html`
    <sys-card variant="outlined" style="max-inline-size: 320px;">
      <h3 slot="header">Outlined Card</h3>
      <p>This card uses a border instead of a shadow for a flatter appearance.</p>
    </sys-card>
  `,
}

export const Filled: Story = {
  render: () => html`
    <sys-card variant="filled" style="max-inline-size: 320px;">
      <h3 slot="header">Filled Card</h3>
      <p>This card uses a tinted background color to differentiate from the surface.</p>
    </sys-card>
  `,
}

export const WithMedia: Story = {
  render: () => html`
    <sys-card variant="elevated" style="max-inline-size: 320px;">
      <img
        slot="media"
        src="https://picsum.photos/seed/systema/640/360"
        alt="Placeholder image"
        style="aspect-ratio: 16/9; object-fit: cover;"
      >
      <h3 slot="header">Card with Media</h3>
      <p>The media slot renders images or video at the top of the card.</p>
    </sys-card>
  `,
}

export const WithHeaderFooter: Story = {
  render: () => html`
    <sys-card variant="elevated" style="max-inline-size: 320px;">
      <h3 slot="header">Full Card Layout</h3>
      <p>This card has header, body, and footer slots all filled with content.</p>
      <div slot="footer" style="display: flex; gap: 0.5rem;">
        <sys-button variant="primary" size="sm">Action</sys-button>
        <sys-button variant="ghost" size="sm">Cancel</sys-button>
      </div>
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
      style="max-inline-size: 320px;"
    >
      <h3 slot="header">Linked Card</h3>
      <p>The entire card is clickable. Hover to see the interactive state. The accessible name comes from the header content.</p>
    </sys-card>
  `,
}

export const CardGrid: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem;">
      <sys-card variant="elevated">
        <h3 slot="header">First Card</h3>
        <p>Cards in a grid align their rows using CSS subgrid.</p>
        <div slot="footer">
          <sys-button variant="ghost" size="sm">Learn more</sys-button>
        </div>
      </sys-card>
      <sys-card variant="elevated">
        <h3 slot="header">Second Card</h3>
        <p>This card has different content length to demonstrate alignment.</p>
        <div slot="footer">
          <sys-button variant="ghost" size="sm">Learn more</sys-button>
        </div>
      </sys-card>
      <sys-card variant="elevated">
        <h3 slot="header">Third Card with a Longer Title</h3>
        <p>Even with varying content, footers stay aligned at the bottom.</p>
        <div slot="footer">
          <sys-button variant="ghost" size="sm">Learn more</sys-button>
        </div>
      </sys-card>
    </div>
  `,
}

export const ResponsiveCard: Story = {
  render: () => html`
    <div style="display: grid; gap: 1.5rem;">
      <p style="color: var(--sys-color-on-surface-muted, #666);">
        Resize the browser or container to see the card adapt via container queries.
      </p>
      <sys-card variant="elevated" style="max-inline-size: 600px;">
        <img
          slot="media"
          src="https://picsum.photos/seed/responsive/640/360"
          alt="Responsive demo"
          style="aspect-ratio: 16/9; object-fit: cover;"
        >
        <h3 slot="header">Responsive Card</h3>
        <p>This card uses container queries to adapt its typography and spacing based on the card's own width, not the viewport.</p>
        <div slot="footer">
          <sys-button variant="primary" size="sm">Primary Action</sys-button>
        </div>
      </sys-card>
    </div>
  `,
}

export const Selectable: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
      <sys-card variant="outlined" selectable>
        <h3 slot="header">Plan A</h3>
        <p>Basic plan with essential features.</p>
      </sys-card>
      <sys-card variant="outlined" selectable selected>
        <h3 slot="header">Plan B</h3>
        <p>Professional plan with advanced tools.</p>
      </sys-card>
      <sys-card variant="outlined" selectable>
        <h3 slot="header">Plan C</h3>
        <p>Enterprise plan with full access.</p>
      </sys-card>
    </div>
  `,
}

export const Horizontal: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-inline-size: 600px;">
      <sys-card variant="elevated" horizontal>
        <img
          slot="media"
          src="https://picsum.photos/seed/horiz1/200/200"
          alt="Thumbnail"
          style="aspect-ratio: 1; object-fit: cover; max-width: 160px;"
        >
        <h3 slot="header">Horizontal Card</h3>
        <p>Media and content sit side-by-side in horizontal mode.</p>
      </sys-card>
      <sys-card variant="outlined" horizontal>
        <img
          slot="media"
          src="https://picsum.photos/seed/horiz2/200/200"
          alt="Thumbnail"
          style="aspect-ratio: 1; object-fit: cover; max-width: 160px;"
        >
        <h3 slot="header">Another Horizontal</h3>
        <p>Works well for list-style layouts like search results or feeds.</p>
      </sys-card>
    </div>
  `,
}

export const Quiet: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem;">
      <sys-card variant="quiet">
        <h3 slot="header">Quiet Card</h3>
        <p>No border or shadow -- content blends with the page surface.</p>
      </sys-card>
      <sys-card variant="quiet">
        <h3 slot="header">Minimal Style</h3>
        <p>Useful for content sections that need structure without visual weight.</p>
      </sys-card>
      <sys-card variant="quiet">
        <h3 slot="header">Clean Layout</h3>
        <p>Hover or select to see the quiet card's subtle interaction states.</p>
      </sys-card>
    </div>
  `,
}
