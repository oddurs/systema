import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Field',
  component: 'sys-field',
  argTypes: {
    labelPosition: {
      control: 'select',
      options: ['top', 'start'],
      description: 'Position of the label relative to the input',
    },
    required: {
      control: 'boolean',
      description: 'Whether the field is required',
    },
    error: {
      control: 'text',
      description: 'Error message to display',
    },
    description: {
      control: 'text',
      description: 'Help text shown below the input',
    },
  },
  args: {
    labelPosition: 'top',
    required: false,
    error: '',
    description: '',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-field
      label-position=${args.labelPosition}
      ?required=${args.required}
      error=${args.error}
      description=${args.description}
    >
      <span slot="label">Label</span>
      <sys-input placeholder="Enter value..."></sys-input>
    </sys-field>
  `,
}

export const WithHelpText: Story = {
  render: () => html`
    <sys-field description="This is helpful context about what to enter.">
      <span slot="label">Username</span>
      <sys-input placeholder="your-username"></sys-input>
    </sys-field>
  `,
}

export const WithError: Story = {
  render: () => html`
    <sys-field error="This field is required.">
      <span slot="label">Email</span>
      <sys-input type="email" error placeholder="you@example.com"></sys-input>
    </sys-field>
  `,
}

export const Required: Story = {
  render: () => html`
    <sys-field required description="Required fields are marked with an asterisk.">
      <span slot="label">Full name</span>
      <sys-input placeholder="Jane Doe"></sys-input>
    </sys-field>
  `,
}

export const LabelPosition: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 2rem; max-width: 500px;">
      <sys-field label-position="top" description="Label is above the input.">
        <span slot="label">Top label</span>
        <sys-input placeholder="Top position"></sys-input>
      </sys-field>
      <sys-field label-position="start" description="Label is to the left of the input.">
        <span slot="label">Start label</span>
        <sys-input placeholder="Start position"></sys-input>
      </sys-field>
    </div>
  `,
}

export const WithInput: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <sys-field required>
        <span slot="label">Email</span>
        <sys-input type="email" placeholder="you@example.com"></sys-input>
      </sys-field>
      <sys-field required>
        <span slot="label">Password</span>
        <sys-input type="password" placeholder="Enter password"></sys-input>
      </sys-field>
    </div>
  `,
}

export const WithSelect: Story = {
  render: () => html`
    <sys-field required description="Select the country you reside in.">
      <span slot="label">Country</span>
      <sys-select placeholder="Select a country">
        <sys-option value="us">United States</sys-option>
        <sys-option value="uk">United Kingdom</sys-option>
        <sys-option value="ca">Canada</sys-option>
        <sys-option value="au">Australia</sys-option>
      </sys-select>
    </sys-field>
  `,
}

export const WithTextarea: Story = {
  render: () => html`
    <sys-field description="Max 500 characters." required>
      <span slot="label">Bio</span>
      <sys-textarea
        placeholder="Tell us about yourself..."
        maxlength=${500}
        show-count
        rows=${4}
      ></sys-textarea>
    </sys-field>
  `,
}

export const ErrorMessageAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Error messages animate in when they appear. Toggle the error state to see the transition.
      </p>
      <sys-field error="This field is required." required>
        <span slot="label">Name</span>
        <sys-input error placeholder="Required field"></sys-input>
      </sys-field>
      <sys-field error="Please enter a valid email address." required>
        <span slot="label">Email</span>
        <sys-input type="email" error value="invalid" placeholder="you@example.com"></sys-input>
      </sys-field>
      <sys-field description="No error here.">
        <span slot="label">Valid field</span>
        <sys-input value="Correct value"></sys-input>
      </sys-field>
    </div>
  `,
}
