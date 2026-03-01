import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/RadioGroup',
  component: 'sys-radio-group',
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Layout direction of radio buttons',
    },
    value: {
      control: 'text',
      description: 'Currently selected value',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the entire group is disabled',
    },
    required: {
      control: 'boolean',
      description: 'Whether a selection is required',
    },
  },
  args: {
    orientation: 'horizontal',
    value: '',
    disabled: false,
    required: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-radio-group
      orientation=${args.orientation}
      value=${args.value}
      ?disabled=${args.disabled}
      ?required=${args.required}
    >
      <sys-radio value="option1">Option 1</sys-radio>
      <sys-radio value="option2">Option 2</sys-radio>
      <sys-radio value="option3">Option 3</sys-radio>
    </sys-radio-group>
  `,
}

export const Horizontal: Story = {
  render: () => html`
    <sys-radio-group orientation="horizontal" value="react">
      <sys-radio value="react">React</sys-radio>
      <sys-radio value="vue">Vue</sys-radio>
      <sys-radio value="angular">Angular</sys-radio>
      <sys-radio value="svelte">Svelte</sys-radio>
    </sys-radio-group>
  `,
}

export const Vertical: Story = {
  render: () => html`
    <sys-radio-group orientation="vertical" value="standard">
      <sys-radio value="economy">Economy</sys-radio>
      <sys-radio value="standard">Standard</sys-radio>
      <sys-radio value="express">Express</sys-radio>
      <sys-radio value="overnight">Overnight</sys-radio>
    </sys-radio-group>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <sys-radio-group orientation="vertical" value="b" disabled>
      <sys-radio value="a">Option A</sys-radio>
      <sys-radio value="b">Option B (selected)</sys-radio>
      <sys-radio value="c">Option C</sys-radio>
    </sys-radio-group>
  `,
}

export const DisabledOption: Story = {
  render: () => html`
    <sys-radio-group orientation="vertical" value="free">
      <sys-radio value="free">Free tier</sys-radio>
      <sys-radio value="pro" disabled>Pro (coming soon)</sys-radio>
      <sys-radio value="enterprise">Enterprise</sys-radio>
    </sys-radio-group>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Horizontal</div>
        <sys-radio-group orientation="horizontal" value="a">
          <sys-radio value="a">Option A</sys-radio>
          <sys-radio value="b">Option B</sys-radio>
          <sys-radio value="c">Option C</sys-radio>
        </sys-radio-group>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Vertical</div>
        <sys-radio-group orientation="vertical" value="b">
          <sys-radio value="a">Option A</sys-radio>
          <sys-radio value="b">Option B</sys-radio>
          <sys-radio value="c">Option C</sys-radio>
        </sys-radio-group>
      </div>
    </div>
  `,
}

export const WithField: Story = {
  render: () => html`
    <sys-field description="Choose how you'd like to be contacted.">
      <span slot="label">Contact preference</span>
      <sys-radio-group orientation="vertical" value="email">
        <sys-radio value="email">Email</sys-radio>
        <sys-radio value="phone">Phone</sys-radio>
        <sys-radio value="mail">Mail</sys-radio>
      </sys-radio-group>
    </sys-field>
  `,
}

export const RovingTabindex: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Tab into the radio group, then use arrow keys to navigate. Only one radio button is in the tab order at a time (roving tabindex pattern).
      </p>
      <sys-button variant="secondary" size="sm">Tab stop before</sys-button>
      <sys-radio-group orientation="vertical" value="b">
        <sys-radio value="a">Option A</sys-radio>
        <sys-radio value="b">Option B (selected)</sys-radio>
        <sys-radio value="c">Option C</sys-radio>
        <sys-radio value="d">Option D</sys-radio>
      </sys-radio-group>
      <sys-button variant="secondary" size="sm">Tab stop after</sys-button>
    </div>
  `,
}
