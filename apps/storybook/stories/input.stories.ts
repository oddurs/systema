import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import '@systema/icons'

const meta: Meta = {
  title: 'Components/Input',
  component: 'sys-input',
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search'],
      description: 'Input type',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Input size',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
    },
    value: {
      control: 'text',
      description: 'Current value',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the input is disabled',
    },
    readonly: {
      control: 'boolean',
      description: 'Whether the input is read-only',
    },
    required: {
      control: 'boolean',
      description: 'Whether the input is required',
    },
    error: {
      control: 'boolean',
      description: 'Whether the input has an error',
    },
  },
  args: {
    type: 'text',
    size: 'md',
    placeholder: '',
    value: '',
    disabled: false,
    readonly: false,
    required: false,
    error: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-input
      type=${args.type}
      size=${args.size}
      placeholder=${args.placeholder}
      value=${args.value}
      ?disabled=${args.disabled}
      ?readonly=${args.readonly}
      ?required=${args.required}
      ?error=${args.error}
    ></sys-input>
  `,
  args: {
    placeholder: 'Enter text...',
  },
}

export const AllTypes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-input type="text" placeholder="Text"></sys-input>
      <sys-input type="email" placeholder="Email"></sys-input>
      <sys-input type="password" placeholder="Password"></sys-input>
      <sys-input type="number" placeholder="Number"></sys-input>
      <sys-input type="tel" placeholder="Telephone"></sys-input>
      <sys-input type="url" placeholder="URL"></sys-input>
      <sys-input type="search" placeholder="Search"></sys-input>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-input size="sm" placeholder="Small"></sys-input>
      <sys-input size="md" placeholder="Medium"></sys-input>
      <sys-input size="lg" placeholder="Large"></sys-input>
    </div>
  `,
}

export const Placeholder: Story = {
  render: () => html`
    <sys-input placeholder="Type something here..." style="max-width: 320px;"></sys-input>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-input disabled placeholder="Disabled empty"></sys-input>
      <sys-input disabled value="Disabled with value"></sys-input>
    </div>
  `,
}

export const Readonly: Story = {
  render: () => html`
    <sys-input readonly value="This value is read-only" style="max-width: 320px;"></sys-input>
  `,
}

export const WithLabel: Story = {
  render: () => html`
    <sys-field description="We'll never share your email.">
      <span slot="label">Email address</span>
      <sys-input type="email" placeholder="you@example.com"></sys-input>
    </sys-field>
  `,
}

export const Clearable: Story = {
  render: () => html`
    <sys-input value="Click the clear button" placeholder="Type to see clear button" style="max-width: 320px;"></sys-input>
  `,
}

export const PasswordToggle: Story = {
  render: () => html`
    <sys-input type="password" value="secret123" placeholder="Enter password" style="max-width: 320px;"></sys-input>
  `,
}

export const Validation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-field error="This field is required.">
        <span slot="label">Required field</span>
        <sys-input required error placeholder="Cannot be empty"></sys-input>
      </sys-field>
      <sys-field error="Please enter a valid email.">
        <span slot="label">Email</span>
        <sys-input type="email" error value="not-an-email" placeholder="you@example.com"></sys-input>
      </sys-field>
    </div>
  `,
}

export const WithIcons: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-input placeholder="Search...">
        <sys-icon slot="prefix" name="search"></sys-icon>
      </sys-input>
      <sys-input type="email" placeholder="you@example.com">
        <sys-icon slot="prefix" name="mail"></sys-icon>
      </sys-input>
      <sys-input placeholder="Enter URL">
        <sys-icon slot="prefix" name="globe"></sys-icon>
        <sys-icon slot="suffix" name="external-link"></sys-icon>
      </sys-input>
    </div>
  `,
}

export const CharacterCount: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-input show-count value="Hello world" placeholder="Type to see count"></sys-input>
      <sys-input show-count maxlength=${50} value="Limited input" placeholder="Max 50 chars"></sys-input>
    </div>
  `,
}

export const SearchType: Story = {
  render: () => html`
    <sys-input type="search" placeholder="Search documentation..." style="max-width: 320px;">
      <sys-icon slot="prefix" name="search"></sys-icon>
    </sys-input>
  `,
}

export const NumberType: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-input type="number" placeholder="Enter quantity" min=${0} max=${100} step=${1}></sys-input>
      <sys-input type="number" placeholder="Price" min=${0} step=${0.01}></sys-input>
    </div>
  `,
}

export const ErrorShake: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-field error="This field is required.">
        <span slot="label">Toggle error to see shake animation</span>
        <sys-input error placeholder="Error state with shake"></sys-input>
      </sys-field>
    </div>
  `,
}
