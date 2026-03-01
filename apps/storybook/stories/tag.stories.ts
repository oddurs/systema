import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Tag',
  component: 'sys-tag',
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'warning', 'error', 'info', 'outline'],
      description: 'Visual style variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Tag size',
    },
    removable: {
      control: 'boolean',
      description: 'Whether the tag shows a dismiss button',
    },
    selectable: {
      control: 'boolean',
      description: 'Whether the tag can be toggled on/off',
    },
    selected: {
      control: 'boolean',
      description: 'Whether the tag is currently selected',
    },
  },
  args: {
    variant: 'primary',
    size: 'md',
    removable: false,
    selectable: false,
    selected: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-tag
      variant=${args.variant}
      size=${args.size}
      ?removable=${args.removable}
      ?selectable=${args.selectable}
      ?selected=${args.selected}
    >
      Tag
    </sys-tag>
  `,
}

export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-tag variant="primary">Primary</sys-tag>
      <sys-tag variant="secondary">Secondary</sys-tag>
      <sys-tag variant="success">Success</sys-tag>
      <sys-tag variant="warning">Warning</sys-tag>
      <sys-tag variant="error">Error</sys-tag>
      <sys-tag variant="info">Info</sys-tag>
      <sys-tag variant="outline">Outline</sys-tag>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-tag size="sm">Small</sys-tag>
      <sys-tag size="md">Medium</sys-tag>
      <sys-tag size="lg">Large</sys-tag>
    </div>
  `,
}

export const Removable: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-tag removable variant="primary">Tag 1</sys-tag>
      <sys-tag removable variant="secondary">Tag 2</sys-tag>
      <sys-tag removable variant="success">Tag 3</sys-tag>
      <sys-tag removable variant="error">Urgent</sys-tag>
      <sys-tag removable variant="outline">Filter</sys-tag>
    </div>
  `,
}

export const Selectable: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-tag selectable variant="primary">JavaScript</sys-tag>
      <sys-tag selectable selected variant="secondary">TypeScript</sys-tag>
      <sys-tag selectable variant="info">Rust</sys-tag>
      <sys-tag selectable variant="outline">Go</sys-tag>
    </div>
  `,
}

export const WithIcon: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <sys-tag variant="success">
        <span slot="icon">&#10003;</span> Approved
      </sys-tag>
      <sys-tag variant="error">
        <span slot="icon">&#10007;</span> Rejected
      </sys-tag>
      <sys-tag variant="warning">
        <span slot="icon">&#9888;</span> Warning
      </sys-tag>
      <sys-tag variant="info">
        <span slot="icon">&#8505;</span> Note
      </sys-tag>
    </div>
  `,
}

export const TagGroup: Story = {
  render: () => html`
    <sys-tag-group label="Categories">
      <sys-tag variant="primary">Design</sys-tag>
      <sys-tag variant="secondary">Development</sys-tag>
      <sys-tag variant="success">Shipped</sys-tag>
      <sys-tag variant="warning">In Review</sys-tag>
      <sys-tag variant="error">Blocked</sys-tag>
      <sys-tag variant="info">Documentation</sys-tag>
      <sys-tag variant="outline">Archived</sys-tag>
    </sys-tag-group>
  `,
}

export const RemovalAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Click the remove button to see the scale-down dismiss animation.
      </p>
      <sys-tag-group label="Skills">
        <sys-tag removable variant="primary">JavaScript</sys-tag>
        <sys-tag removable variant="secondary">TypeScript</sys-tag>
        <sys-tag removable variant="success">React</sys-tag>
        <sys-tag removable variant="info">Node.js</sys-tag>
        <sys-tag removable variant="warning">GraphQL</sys-tag>
        <sys-tag removable variant="error">Deprecated</sys-tag>
        <sys-tag removable variant="outline">Legacy</sys-tag>
      </sys-tag-group>
    </div>
  `,
}

export const TagGroupKeyboard: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Use Tab to focus the group, then arrow keys to navigate between tags. Enter/Space toggles selection.
      </p>
      <sys-tag-group label="Languages">
        <sys-tag selectable variant="primary">English</sys-tag>
        <sys-tag selectable variant="secondary">Spanish</sys-tag>
        <sys-tag selectable selected variant="info">French</sys-tag>
        <sys-tag selectable variant="outline">German</sys-tag>
        <sys-tag selectable variant="success">Japanese</sys-tag>
      </sys-tag-group>
    </div>
  `,
}
