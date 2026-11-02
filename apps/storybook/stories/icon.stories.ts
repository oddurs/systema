import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/icons'

const allIconNames = [
  // Navigation
  'chevron-down', 'chevron-up', 'chevron-left', 'chevron-right',
  'arrow-down', 'arrow-up', 'arrow-left', 'arrow-right',
  'external-link', 'menu',
  // Action
  'check', 'x', 'plus', 'minus', 'search', 'edit', 'trash2', 'copy',
  'download', 'upload', 'filter', 'sort-asc', 'refresh-cw', 'share2', 'link',
  'ellipsis', 'ellipsis-vertical',
  // Status
  'info', 'triangle-alert', 'circle-x', 'circle-check', 'eye', 'eye-off',
  'lock', 'unlock', 'bell', 'star', 'heart', 'bookmark',
  // Media
  'image', 'code', 'terminal', 'folder', 'file',
  // General
  'settings', 'user', 'home', 'mail', 'phone', 'calendar', 'clock', 'globe',
]

const meta: Meta = {
  title: 'Components/Icon',
  component: 'sys-icon',
  argTypes: {
    name: {
      control: 'select',
      options: allIconNames,
      description: 'Icon name from the registry',
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Icon size preset',
    },
    label: {
      control: 'text',
      description: 'Accessible label (sets role="img" and aria-label)',
    },
  },
  args: {
    name: 'check',
    size: 'md',
    label: '',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-icon name=${args.name} size=${args.size} label=${args.label}></sys-icon>
  `,
}

export const Gallery: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 1rem;">
      ${allIconNames.map(
        (name) => html`
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 1rem; border: 1px solid #e0e0e0; border-radius: 8px;">
            <sys-icon name=${name} size="md"></sys-icon>
            <span style="font-size: 0.75rem; color: #666; text-align: center; word-break: break-word;">${name}</span>
          </div>
        `,
      )}
    </div>
  `,
}

export const SizeComparison: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; align-items: end;">
      ${(['xs', 'sm', 'md', 'lg', 'xl'] as const).map(
        (size) => html`
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
            <sys-icon name="star" size=${size}></sys-icon>
            <span style="font-size: 0.75rem; color: #666;">${size}</span>
          </div>
        `,
      )}
    </div>
  `,
}

export const Colors: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; align-items: center;">
      <div style="color: #000; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
        <sys-icon name="heart" size="lg"></sys-icon>
        <span style="font-size: 0.75rem;">Default</span>
      </div>
      <div style="color: #e53e3e; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
        <sys-icon name="heart" size="lg"></sys-icon>
        <span style="font-size: 0.75rem;">Red</span>
      </div>
      <div style="color: #3182ce; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
        <sys-icon name="heart" size="lg"></sys-icon>
        <span style="font-size: 0.75rem;">Blue</span>
      </div>
      <div style="color: #38a169; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
        <sys-icon name="heart" size="lg"></sys-icon>
        <span style="font-size: 0.75rem;">Green</span>
      </div>
      <div style="color: #d69e2e; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
        <sys-icon name="heart" size="lg"></sys-icon>
        <span style="font-size: 0.75rem;">Yellow</span>
      </div>
      <div style="color: #805ad5; display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
        <sys-icon name="heart" size="lg"></sys-icon>
        <span style="font-size: 0.75rem;">Purple</span>
      </div>
    </div>
  `,
}

export const AccessibleIcon: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; align-items: center;">
      <sys-icon name="triangle-alert" size="lg" label="Warning: action required"></sys-icon>
      <span>This icon has <code>role="img"</code> and <code>aria-label="Warning: action required"</code></span>
    </div>
  `,
}

export const DecorativeIcon: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; align-items: center;">
      <sys-icon name="star" size="lg"></sys-icon>
      <span>This icon has <code>aria-hidden="true"</code> (no label set, purely decorative)</span>
    </div>
  `,
}
