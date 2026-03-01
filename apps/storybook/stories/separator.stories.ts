import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Separator',
  component: 'sys-separator',
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Orientation of the separator',
    },
    decorative: {
      control: 'boolean',
      description: 'Whether the separator is purely decorative (role=none)',
    },
    label: {
      control: 'text',
      description: 'Optional label text displayed in the middle of the line',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Thickness of the separator line',
    },
  },
  args: {
    orientation: 'horizontal',
    decorative: false,
    size: 'sm',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-separator
      orientation=${args.orientation}
      ?decorative=${args.decorative}
      label=${args.label || ''}
    ></sys-separator>
  `,
}

export const Vertical: Story = {
  render: () => html`
    <div style="display: flex; align-items: center; gap: 0; height: 48px;">
      <span>Left</span>
      <sys-separator orientation="vertical"></sys-separator>
      <span>Right</span>
    </div>
  `,
}

export const WithLabel: Story = {
  render: () => html`
    <sys-separator label="OR"></sys-separator>
  `,
}

export const Decorative: Story = {
  render: () => html`
    <p>This separator is purely decorative and has role=none for accessibility.</p>
    <sys-separator decorative></sys-separator>
    <p>Content continues below.</p>
  `,
}

export const InContent: Story = {
  render: () => html`
    <div style="max-width: 400px;">
      <h3 style="margin: 0 0 0.5rem;">Section One</h3>
      <p style="margin: 0;">Some content for the first section.</p>
      <sys-separator></sys-separator>
      <h3 style="margin: 0 0 0.5rem;">Section Two</h3>
      <p style="margin: 0;">Some content for the second section.</p>
      <sys-separator label="More"></sys-separator>
      <h3 style="margin: 0 0 0.5rem;">Section Three</h3>
      <p style="margin: 0;">Some content for the third section.</p>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Small (default)</p>
        <sys-separator size="sm"></sys-separator>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Medium</p>
        <sys-separator size="md"></sys-separator>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Large</p>
        <sys-separator size="lg"></sys-separator>
      </div>
    </div>
  `,
}

export const ContentSlot: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <sys-separator label="OR"></sys-separator>
      <sys-separator label="Section Break"></sys-separator>
      <sys-separator>
        <span slot="content" style="padding: 0 0.5rem; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: gray;">
          Chapter 2
        </span>
      </sys-separator>
    </div>
  `,
}

export const InToolbar: Story = {
  render: () => html`
    <div style="display: flex; align-items: center; gap: 0; height: 40px; padding: 0.5rem; border: 1px solid #ccc; border-radius: 0.5rem;">
      <sys-button variant="ghost" size="sm">Cut</sys-button>
      <sys-button variant="ghost" size="sm">Copy</sys-button>
      <sys-button variant="ghost" size="sm">Paste</sys-button>
      <sys-separator orientation="vertical" decorative></sys-separator>
      <sys-button variant="ghost" size="sm">Undo</sys-button>
      <sys-button variant="ghost" size="sm">Redo</sys-button>
    </div>
  `,
}
