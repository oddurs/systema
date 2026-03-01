import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Textarea',
  component: 'sys-textarea',
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Textarea size',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
    },
    value: {
      control: 'text',
      description: 'Current value',
    },
    rows: {
      control: 'number',
      description: 'Number of visible rows',
    },
    resize: {
      control: 'select',
      options: ['none', 'vertical', 'both', 'auto'],
      description: 'Resize behavior',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the textarea is disabled',
    },
    readonly: {
      control: 'boolean',
      description: 'Whether the textarea is read-only',
    },
    required: {
      control: 'boolean',
      description: 'Whether the textarea is required',
    },
    showCount: {
      control: 'boolean',
      description: 'Show character count',
    },
    maxlength: {
      control: 'number',
      description: 'Maximum character length',
    },
  },
  args: {
    size: 'md',
    placeholder: '',
    value: '',
    rows: 3,
    resize: 'vertical',
    disabled: false,
    readonly: false,
    required: false,
    showCount: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-textarea
      size=${args.size}
      placeholder=${args.placeholder}
      value=${args.value}
      rows=${args.rows}
      resize=${args.resize}
      ?disabled=${args.disabled}
      ?readonly=${args.readonly}
      ?required=${args.required}
      ?show-count=${args.showCount}
    ></sys-textarea>
  `,
  args: {
    placeholder: 'Enter your message...',
  },
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
      <sys-textarea size="sm" placeholder="Small textarea"></sys-textarea>
      <sys-textarea size="md" placeholder="Medium textarea"></sys-textarea>
      <sys-textarea size="lg" placeholder="Large textarea"></sys-textarea>
    </div>
  `,
}

export const Placeholder: Story = {
  render: () => html`
    <sys-textarea placeholder="Write your thoughts here..." style="max-width: 400px;"></sys-textarea>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
      <sys-textarea disabled placeholder="Disabled empty"></sys-textarea>
      <sys-textarea disabled value="Disabled with content"></sys-textarea>
    </div>
  `,
}

export const Readonly: Story = {
  render: () => html`
    <sys-textarea readonly value="This content is read-only and cannot be edited." style="max-width: 400px;"></sys-textarea>
  `,
}

export const AutoResize: Story = {
  render: () => html`
    <sys-textarea
      resize="auto"
      placeholder="Start typing — the textarea will grow automatically..."
      style="max-width: 400px;"
    ></sys-textarea>
  `,
}

export const WithCharCount: Story = {
  render: () => html`
    <sys-textarea
      show-count
      value="This textarea shows a character count."
      style="max-width: 400px;"
    ></sys-textarea>
  `,
}

export const MaxLength: Story = {
  render: () => html`
    <sys-textarea
      show-count
      maxlength=${200}
      placeholder="Limited to 200 characters..."
      style="max-width: 400px;"
    ></sys-textarea>
  `,
}

export const WithField: Story = {
  render: () => html`
    <sys-field description="Provide a detailed description of the issue.">
      <span slot="label">Description</span>
      <sys-textarea rows=${5} placeholder="Describe what happened..."></sys-textarea>
    </sys-field>
  `,
}

export const CharacterCountThresholds: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Approaching limit (warning)</p>
        <sys-textarea show-count maxlength=${100} value="This text is getting close to the character limit and should show a warning indicator as it approaches"></sys-textarea>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">At limit (error)</p>
        <sys-textarea show-count maxlength=${50} value="This text is exactly at the fifty character limit"></sys-textarea>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">No limit (count only)</p>
        <sys-textarea show-count value="Character count without a maximum limit"></sys-textarea>
      </div>
    </div>
  `,
}
