import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Checkbox',
  component: 'sys-checkbox',
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Whether the checkbox is checked',
    },
    indeterminate: {
      control: 'boolean',
      description: 'Whether the checkbox is in an indeterminate state',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the checkbox is disabled',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Checkbox size',
    },
    value: {
      control: 'text',
      description: 'Form value when checked',
    },
  },
  args: {
    checked: false,
    indeterminate: false,
    disabled: false,
    size: 'md',
    value: 'on',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-checkbox
      ?checked=${args.checked}
      ?indeterminate=${args.indeterminate}
      ?disabled=${args.disabled}
      size=${args.size}
      value=${args.value}
    >
      Accept terms and conditions
    </sys-checkbox>
  `,
}

export const Checked: Story = {
  render: () => html`
    <sys-checkbox checked>This is checked</sys-checkbox>
  `,
}

export const Indeterminate: Story = {
  render: () => html`
    <sys-checkbox indeterminate>Indeterminate state</sys-checkbox>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      <sys-checkbox disabled>Disabled unchecked</sys-checkbox>
      <sys-checkbox disabled checked>Disabled checked</sys-checkbox>
      <sys-checkbox disabled indeterminate>Disabled indeterminate</sys-checkbox>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      <sys-checkbox size="sm">Small checkbox</sys-checkbox>
      <sys-checkbox size="md">Medium checkbox</sys-checkbox>
      <sys-checkbox size="lg">Large checkbox</sys-checkbox>
    </div>
  `,
}

export const Group: Story = {
  render: () => html`
    <fieldset style="border: none; padding: 0; margin: 0;">
      <legend style="font-weight: 600; margin-bottom: 0.5rem;">Notifications</legend>
      <div style="display: flex; flex-direction: column; gap: 0.5rem;">
        <sys-checkbox checked value="email">Email notifications</sys-checkbox>
        <sys-checkbox value="sms">SMS notifications</sys-checkbox>
        <sys-checkbox checked value="push">Push notifications</sys-checkbox>
        <sys-checkbox value="slack">Slack notifications</sys-checkbox>
      </div>
    </fieldset>
  `,
}

export const IndeterminateParent: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
      <sys-checkbox indeterminate>Select all items</sys-checkbox>
      <div style="margin-inline-start: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem;">
        <sys-checkbox checked>Item 1</sys-checkbox>
        <sys-checkbox>Item 2</sys-checkbox>
        <sys-checkbox checked>Item 3</sys-checkbox>
      </div>
    </div>
  `,
}

export const CheckAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">Click the checkboxes to see the draw-in animation.</p>
      <sys-checkbox>Animate me</sys-checkbox>
      <sys-checkbox>Click to check</sys-checkbox>
      <sys-checkbox>Toggle on/off</sys-checkbox>
    </div>
  `,
}
