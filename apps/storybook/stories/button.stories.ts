import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import '@systema/icons'

const meta: Meta = {
  title: 'Components/Button',
  component: 'sys-button',
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'danger', 'outline'],
      description: 'Visual style variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Button size',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the button is disabled',
    },
    loading: {
      control: 'boolean',
      description: 'Whether the button is in a loading state',
    },
    href: {
      control: 'text',
      description: 'URL for link-style buttons',
    },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
      description: 'Button type for form participation',
    },
  },
  args: {
    variant: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
  },
}

export default meta
type Story = StoryObj

export const Primary: Story = {
  render: (args) => html`
    <sys-button
      variant=${args.variant}
      size=${args.size}
      ?disabled=${args.disabled}
      ?loading=${args.loading}
    >
      Primary Button
    </sys-button>
  `,
  args: {
    variant: 'primary',
  },
}

export const Secondary: Story = {
  render: (args) => html`
    <sys-button
      variant=${args.variant}
      size=${args.size}
      ?disabled=${args.disabled}
      ?loading=${args.loading}
    >
      Secondary Button
    </sys-button>
  `,
  args: {
    variant: 'secondary',
  },
}

export const Ghost: Story = {
  render: (args) => html`
    <sys-button
      variant=${args.variant}
      size=${args.size}
      ?disabled=${args.disabled}
      ?loading=${args.loading}
    >
      Ghost Button
    </sys-button>
  `,
  args: {
    variant: 'ghost',
  },
}

export const Danger: Story = {
  render: (args) => html`
    <sys-button
      variant=${args.variant}
      size=${args.size}
      ?disabled=${args.disabled}
      ?loading=${args.loading}
    >
      Danger Button
    </sys-button>
  `,
  args: {
    variant: 'danger',
  },
}

export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button variant="primary">Primary</sys-button>
      <sys-button variant="secondary">Secondary</sys-button>
      <sys-button variant="ghost">Ghost</sys-button>
      <sys-button variant="danger">Danger</sys-button>
      <sys-button variant="outline">Outline</sys-button>
    </div>
  `,
}

export const AllSizes: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button size="sm">Small</sys-button>
      <sys-button size="md">Medium</sys-button>
      <sys-button size="lg">Large</sys-button>
    </div>
  `,
}

export const WithIconStart: Story = {
  render: (args) => html`
    <sys-button variant=${args.variant} size=${args.size}>
      <sys-icon slot="icon-start" name="check"></sys-icon>
      Confirm
    </sys-button>
  `,
}

export const WithIconEnd: Story = {
  render: (args) => html`
    <sys-button variant=${args.variant} size=${args.size}>
      Next
      <sys-icon slot="icon-end" name="arrow-right"></sys-icon>
    </sys-button>
  `,
}

export const IconOnly: Story = {
  render: (args) => html`
    <sys-button variant=${args.variant} size=${args.size} aria-label="Settings">
      <sys-icon slot="icon-start" name="settings"></sys-icon>
    </sys-button>
  `,
}

export const Loading: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button variant="primary" loading>Loading</sys-button>
      <sys-button variant="secondary" loading>Loading</sys-button>
      <sys-button variant="ghost" loading>Loading</sys-button>
      <sys-button variant="danger" loading>Loading</sys-button>
    </div>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button variant="primary" disabled>Disabled</sys-button>
      <sys-button variant="secondary" disabled>Disabled</sys-button>
      <sys-button variant="ghost" disabled>Disabled</sys-button>
      <sys-button variant="danger" disabled>Disabled</sys-button>
    </div>
  `,
}

export const LinkButton: Story = {
  render: (args) => html`
    <sys-button
      variant=${args.variant}
      size=${args.size}
      href="https://example.com"
      target="_blank"
    >
      Visit Example
      <sys-icon slot="icon-end" name="external-link"></sys-icon>
    </sys-button>
  `,
}

export const ToggleButton: Story = {
  render: () => html`
    <sys-button variant="secondary" .pressed=${false}>
      <sys-icon slot="icon-start" name="star"></sys-icon>
      Favorite
    </sys-button>
  `,
}

export const Pending: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button variant="primary" loading>Saving...</sys-button>
      <sys-button variant="secondary" loading>Processing...</sys-button>
      <sys-button variant="danger" loading>Deleting...</sys-button>
    </div>
  `,
}

export const IconOnlyMode: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button variant="primary" size="sm" aria-label="Edit">
        <sys-icon slot="icon-start" name="edit"></sys-icon>
      </sys-button>
      <sys-button variant="secondary" size="md" aria-label="Search">
        <sys-icon slot="icon-start" name="search"></sys-icon>
      </sys-button>
      <sys-button variant="ghost" size="lg" aria-label="Settings">
        <sys-icon slot="icon-start" name="settings"></sys-icon>
      </sys-button>
      <sys-button variant="danger" size="md" aria-label="Delete">
        <sys-icon slot="icon-start" name="trash"></sys-icon>
      </sys-button>
    </div>
  `,
}

export const PressScale: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
      <sys-button variant="primary">Click and hold to see press scale</sys-button>
      <sys-button variant="secondary">Press me</sys-button>
      <sys-button variant="ghost">Ghost press</sys-button>
    </div>
  `,
}
