import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Badge',
  component: 'sys-badge',
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'outline'],
      description: 'Visual style variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Badge size',
    },
    pill: {
      control: 'boolean',
      description: 'Whether the badge has fully rounded (pill) shape',
    },
    dot: {
      control: 'boolean',
      description: 'Whether the badge renders as a small colored dot',
    },
    removable: {
      control: 'boolean',
      description: 'Whether the badge shows a dismiss button',
    },
    max: {
      control: 'number',
      description: 'Max value for counter mode (e.g., 99 shows "99+")',
    },
    pulse: {
      control: 'boolean',
      description: 'Whether the badge has a pulsing animation',
    },
    position: {
      control: 'select',
      options: [undefined, 'top-right', 'top-left', 'bottom-right', 'bottom-left'],
      description: 'Position when overlaying a parent element',
    },
  },
  args: {
    variant: 'primary',
    size: 'md',
    pill: false,
    dot: false,
    removable: false,
    pulse: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-badge
      variant=${args.variant}
      size=${args.size}
      ?pill=${args.pill}
      ?dot=${args.dot}
      ?removable=${args.removable}
    >
      Badge
    </sys-badge>
  `,
}

export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge variant="primary">Primary</sys-badge>
      <sys-badge variant="secondary">Secondary</sys-badge>
      <sys-badge variant="success">Success</sys-badge>
      <sys-badge variant="warning">Warning</sys-badge>
      <sys-badge variant="error">Error</sys-badge>
      <sys-badge variant="info">Info</sys-badge>
      <sys-badge variant="outline">Outline</sys-badge>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge size="sm">Small</sys-badge>
      <sys-badge size="md">Medium</sys-badge>
      <sys-badge size="lg">Large</sys-badge>
    </div>
  `,
}

export const Pill: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge pill variant="primary">Primary</sys-badge>
      <sys-badge pill variant="secondary">Secondary</sys-badge>
      <sys-badge pill variant="success">Success</sys-badge>
      <sys-badge pill variant="warning">Warning</sys-badge>
      <sys-badge pill variant="error">Error</sys-badge>
      <sys-badge pill variant="info">Info</sys-badge>
      <sys-badge pill variant="outline">Outline</sys-badge>
    </div>
  `,
}

export const Dot: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center;">
      <sys-badge dot variant="primary" aria-label="Primary status"></sys-badge>
      <sys-badge dot variant="success" aria-label="Online"></sys-badge>
      <sys-badge dot variant="warning" aria-label="Away"></sys-badge>
      <sys-badge dot variant="error" aria-label="Offline"></sys-badge>
      <sys-badge dot variant="info" aria-label="Info"></sys-badge>
    </div>
  `,
}

export const Counter: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge variant="error" .max=${99} pill>5</sys-badge>
      <sys-badge variant="error" .max=${99} pill>42</sys-badge>
      <sys-badge variant="error" .max=${99} pill>99</sys-badge>
      <sys-badge variant="error" .max=${99} pill>150</sys-badge>
      <sys-badge variant="error" .max=${9} pill>10</sys-badge>
    </div>
  `,
}

export const Removable: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge removable variant="primary">Tag 1</sys-badge>
      <sys-badge removable variant="secondary">Tag 2</sys-badge>
      <sys-badge removable variant="success">Tag 3</sys-badge>
      <sys-badge removable pill variant="info">Removable Pill</sys-badge>
    </div>
  `,
}

export const Pulse: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge pulse variant="error" dot aria-label="New notifications"></sys-badge>
      <sys-badge pulse variant="success">Live</sys-badge>
      <sys-badge pulse variant="error" pill>3</sys-badge>
      <sys-badge pulse variant="warning">Recording</sys-badge>
    </div>
  `,
}

export const Positioned: Story = {
  render: () => html`
    <div style="display: flex; gap: 3rem; flex-wrap: wrap; align-items: center;">
      <div style="position: relative; display: inline-flex;">
        <sys-button variant="ghost" aria-label="Notifications">
          <sys-icon slot="icon-start" name="bell"></sys-icon>
        </sys-button>
        <sys-badge variant="error" position="top-right" pill>5</sys-badge>
      </div>
      <div style="position: relative; display: inline-flex;">
        <sys-button variant="ghost" aria-label="Messages">
          <sys-icon slot="icon-start" name="mail"></sys-icon>
        </sys-button>
        <sys-badge variant="error" position="top-right" dot pulse aria-label="Unread messages"></sys-badge>
      </div>
      <div style="position: relative; display: inline-flex;">
        <sys-avatar name="Jane Doe"></sys-avatar>
        <sys-badge variant="success" position="bottom-right" dot aria-label="Online"></sys-badge>
      </div>
    </div>
  `,
}

export const MaxCount: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge variant="error" .max=${99} pill>5</sys-badge>
      <sys-badge variant="error" .max=${99} pill>42</sys-badge>
      <sys-badge variant="error" .max=${99} pill>99</sys-badge>
      <sys-badge variant="error" .max=${99} pill>150</sys-badge>
      <sys-badge variant="error" .max=${9} pill>10</sys-badge>
      <sys-badge variant="error" .max=${999} pill>1500</sys-badge>
    </div>
  `,
}

export const WithIcon: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-badge variant="success">
        <span style="margin-inline-end: 0.25em;">&#10003;</span> Approved
      </sys-badge>
      <sys-badge variant="error">
        <span style="margin-inline-end: 0.25em;">&#10007;</span> Rejected
      </sys-badge>
      <sys-badge variant="warning">
        <span style="margin-inline-end: 0.25em;">&#9888;</span> Warning
      </sys-badge>
      <sys-badge variant="info">
        <span style="margin-inline-end: 0.25em;">&#8505;</span> Note
      </sys-badge>
    </div>
  `,
}
