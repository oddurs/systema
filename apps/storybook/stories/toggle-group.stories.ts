import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/ToggleGroup',
  component: 'sys-toggle-group',
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Layout direction of toggle items',
    },
    value: {
      control: 'text',
      description: 'Currently selected value(s)',
    },
    multiple: {
      control: 'boolean',
      description: 'Allow multiple items to be selected',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the entire group is disabled',
    },
    compact: {
      control: 'boolean',
      description: 'Reduce gap between items',
    },
    justified: {
      control: 'boolean',
      description: 'Stretch items to fill available width',
    },
  },
  args: {
    orientation: 'horizontal',
    value: '',
    multiple: false,
    disabled: false,
    compact: false,
    justified: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-toggle-group
      orientation=${args.orientation}
      value=${args.value}
      ?multiple=${args.multiple}
      ?disabled=${args.disabled}
    >
      <sys-toggle-item value="left">Left</sys-toggle-item>
      <sys-toggle-item value="center">Center</sys-toggle-item>
      <sys-toggle-item value="right">Right</sys-toggle-item>
    </sys-toggle-group>
  `,
}

export const SingleSelect: Story = {
  render: () => html`
    <sys-toggle-group value="grid">
      <sys-toggle-item value="list">List</sys-toggle-item>
      <sys-toggle-item value="grid">Grid</sys-toggle-item>
      <sys-toggle-item value="columns">Columns</sys-toggle-item>
    </sys-toggle-group>
  `,
}

export const MultipleSelect: Story = {
  render: () => html`
    <sys-toggle-group multiple value="bold,italic">
      <sys-toggle-item value="bold">Bold</sys-toggle-item>
      <sys-toggle-item value="italic">Italic</sys-toggle-item>
      <sys-toggle-item value="underline">Underline</sys-toggle-item>
      <sys-toggle-item value="strikethrough">Strike</sys-toggle-item>
    </sys-toggle-group>
  `,
}

export const Vertical: Story = {
  render: () => html`
    <sys-toggle-group orientation="vertical" value="compact">
      <sys-toggle-item value="comfortable">Comfortable</sys-toggle-item>
      <sys-toggle-item value="compact">Compact</sys-toggle-item>
      <sys-toggle-item value="dense">Dense</sys-toggle-item>
    </sys-toggle-group>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Entire group disabled</div>
        <sys-toggle-group value="center" disabled>
          <sys-toggle-item value="left">Left</sys-toggle-item>
          <sys-toggle-item value="center">Center</sys-toggle-item>
          <sys-toggle-item value="right">Right</sys-toggle-item>
        </sys-toggle-group>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Individual item disabled</div>
        <sys-toggle-group value="left">
          <sys-toggle-item value="left">Left</sys-toggle-item>
          <sys-toggle-item value="center" disabled>Center</sys-toggle-item>
          <sys-toggle-item value="right">Right</sys-toggle-item>
        </sys-toggle-group>
      </div>
    </div>
  `,
}

export const WithIcons: Story = {
  render: () => html`
    <sys-toggle-group value="grid">
      <sys-toggle-item value="list">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="1" y="2" width="14" height="2" rx="0.5"/>
          <rect x="1" y="7" width="14" height="2" rx="0.5"/>
          <rect x="1" y="12" width="14" height="2" rx="0.5"/>
        </svg>
      </sys-toggle-item>
      <sys-toggle-item value="grid">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="1" y="1" width="6" height="6" rx="1"/>
          <rect x="9" y="1" width="6" height="6" rx="1"/>
          <rect x="1" y="9" width="6" height="6" rx="1"/>
          <rect x="9" y="9" width="6" height="6" rx="1"/>
        </svg>
      </sys-toggle-item>
      <sys-toggle-item value="columns">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="1" y="1" width="4" height="14" rx="0.5"/>
          <rect x="6" y="1" width="4" height="14" rx="0.5"/>
          <rect x="11" y="1" width="4" height="14" rx="0.5"/>
        </svg>
      </sys-toggle-item>
    </sys-toggle-group>
  `,
}

export const Compact: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Default spacing</div>
        <sys-toggle-group value="center">
          <sys-toggle-item value="left">Left</sys-toggle-item>
          <sys-toggle-item value="center">Center</sys-toggle-item>
          <sys-toggle-item value="right">Right</sys-toggle-item>
        </sys-toggle-group>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Compact spacing</div>
        <sys-toggle-group compact value="center">
          <sys-toggle-item value="left">Left</sys-toggle-item>
          <sys-toggle-item value="center">Center</sys-toggle-item>
          <sys-toggle-item value="right">Right</sys-toggle-item>
        </sys-toggle-group>
      </div>
    </div>
  `,
}

export const Justified: Story = {
  render: () => html`
    <div style="max-width: 400px;">
      <div style="font-weight: 600; margin-bottom: 0.5rem;">Items stretch to fill the container</div>
      <sys-toggle-group justified value="grid">
        <sys-toggle-item value="list">List</sys-toggle-item>
        <sys-toggle-item value="grid">Grid</sys-toggle-item>
        <sys-toggle-item value="columns">Columns</sys-toggle-item>
      </sys-toggle-group>
    </div>
  `,
}

export const SlidingIndicator: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Click different items to see the sliding indicator animate between selections.
      </p>
      <sys-toggle-group value="center">
        <sys-toggle-item value="left">Left</sys-toggle-item>
        <sys-toggle-item value="center">Center</sys-toggle-item>
        <sys-toggle-item value="right">Right</sys-toggle-item>
        <sys-toggle-item value="justify">Justify</sys-toggle-item>
      </sys-toggle-group>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Horizontal (single select)</div>
        <sys-toggle-group value="center">
          <sys-toggle-item value="left">Left</sys-toggle-item>
          <sys-toggle-item value="center">Center</sys-toggle-item>
          <sys-toggle-item value="right">Right</sys-toggle-item>
        </sys-toggle-group>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Horizontal (multiple select)</div>
        <sys-toggle-group multiple value="bold,underline">
          <sys-toggle-item value="bold">B</sys-toggle-item>
          <sys-toggle-item value="italic">I</sys-toggle-item>
          <sys-toggle-item value="underline">U</sys-toggle-item>
        </sys-toggle-group>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Vertical</div>
        <sys-toggle-group orientation="vertical" value="option2">
          <sys-toggle-item value="option1">Option 1</sys-toggle-item>
          <sys-toggle-item value="option2">Option 2</sys-toggle-item>
          <sys-toggle-item value="option3">Option 3</sys-toggle-item>
        </sys-toggle-group>
      </div>
    </div>
  `,
}
