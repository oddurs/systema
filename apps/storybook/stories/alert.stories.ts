import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Alert',
  component: 'sys-alert',
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Visual style variant',
    },
    dismissible: {
      control: 'boolean',
      description: 'Whether the alert can be dismissed',
    },
  },
  args: {
    variant: 'info',
    dismissible: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-alert
      variant=${args.variant}
      ?dismissible=${args.dismissible}
    >
      This is an informational alert message.
    </sys-alert>
  `,
}

export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-alert variant="info">
        <span slot="title">Info</span>
        This is an informational message.
      </sys-alert>
      <sys-alert variant="success">
        <span slot="title">Success</span>
        The operation completed successfully.
      </sys-alert>
      <sys-alert variant="warning">
        <span slot="title">Warning</span>
        Please review this before proceeding.
      </sys-alert>
      <sys-alert variant="error">
        <span slot="title">Error</span>
        Something went wrong. Please try again.
      </sys-alert>
    </div>
  `,
}

export const WithTitle: Story = {
  render: (args) => html`
    <sys-alert variant=${args.variant}>
      <span slot="title">Important Notice</span>
      This alert has a title and a description to provide more context.
    </sys-alert>
  `,
}

export const Dismissible: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-alert variant="info" dismissible>
        <span slot="title">Dismissible Info</span>
        Click the close button to dismiss this alert.
      </sys-alert>
      <sys-alert variant="success" dismissible>
        <span slot="title">Dismissible Success</span>
        This success message can be dismissed.
      </sys-alert>
      <sys-alert variant="warning" dismissible>
        <span slot="title">Dismissible Warning</span>
        This warning can be dismissed.
      </sys-alert>
      <sys-alert variant="error" dismissible>
        <span slot="title">Dismissible Error</span>
        This error message can be dismissed.
      </sys-alert>
    </div>
  `,
}

export const WithAction: Story = {
  render: (args) => html`
    <sys-alert variant=${args.variant}>
      <span slot="title">Update Available</span>
      A new version is available. Please update to get the latest features.
      <sys-button slot="action" variant="outline" size="sm">
        Update Now
      </sys-button>
    </sys-alert>
  `,
  args: {
    variant: 'info',
  },
}

export const CustomIcon: Story = {
  render: (args) => html`
    <sys-alert variant=${args.variant}>
      <svg slot="icon" viewBox="0 0 20 20" fill="currentColor" style="width:1.25em;height:1.25em">
        <path d="M10 2a6 6 0 0 0-6 6c0 1.89.88 3.57 2.25 4.66A2 2 0 0 1 7 14.5V15a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1v-.5a2 2 0 0 1 .75-1.84A6 6 0 0 0 10 2ZM8 17.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5Z"/>
      </svg>
      <span slot="title">Tip</span>
      You can override the default icon by using the icon slot.
    </sys-alert>
  `,
  args: {
    variant: 'info',
  },
}
