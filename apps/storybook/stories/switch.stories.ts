import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Switch',
  component: 'sys-switch',
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Whether the switch is on',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the switch is disabled',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Switch size',
    },
  },
  args: {
    checked: false,
    disabled: false,
    size: 'md',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-switch
      ?checked=${args.checked}
      ?disabled=${args.disabled}
      size=${args.size}
    >
      Enable feature
    </sys-switch>
  `,
}

export const Checked: Story = {
  render: () => html`
    <sys-switch checked>Active</sys-switch>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      <sys-switch disabled>Disabled off</sys-switch>
      <sys-switch disabled checked>Disabled on</sys-switch>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      <sys-switch size="sm">Small switch</sys-switch>
      <sys-switch size="md">Medium switch</sys-switch>
      <sys-switch size="lg">Large switch</sys-switch>
    </div>
  `,
}

export const WithLabel: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-weight: 600;">Dark mode</div>
          <div style="font-size: 0.875rem; color: #666;">Switch to dark theme</div>
        </div>
        <sys-switch></sys-switch>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-weight: 600;">Notifications</div>
          <div style="font-size: 0.875rem; color: #666;">Receive push notifications</div>
        </div>
        <sys-switch checked></sys-switch>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <div style="font-weight: 600;">Auto-save</div>
          <div style="font-size: 0.875rem; color: #666;">Automatically save changes</div>
        </div>
        <sys-switch checked></sys-switch>
      </div>
    </div>
  `,
}

export const SpringAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Toggle the switches to see the spring thumb animation and squish on press.
      </p>
      <sys-switch>Spring animation</sys-switch>
      <sys-switch checked>Toggle off to see reverse</sys-switch>
      <sys-switch size="lg">Large switch with spring</sys-switch>
    </div>
  `,
}
