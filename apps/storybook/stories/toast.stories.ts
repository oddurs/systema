import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import { SysToastProvider } from '@systema/components'

const meta: Meta = {
  title: 'Components/Toast',
  component: 'sys-toast',
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'error'],
      description: 'Visual style variant of the toast',
    },
    position: {
      control: 'select',
      options: ['top-right', 'top-left', 'top-center', 'bottom-right', 'bottom-left', 'bottom-center'],
      description: 'Position of the toast container',
    },
  },
  args: {
    variant: 'info',
    position: 'top-right',
  },
}

export default meta
type Story = StoryObj

export const AllVariants: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'This is an informational message.', variant: 'info' })
        }}
      >
        Info Toast
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Operation completed successfully!', variant: 'success' })
        }}
      >
        Success Toast
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Please review before continuing.', variant: 'warning' })
        }}
      >
        Warning Toast
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Something went wrong. Please try again.', variant: 'error' })
        }}
      >
        Error Toast
      </sys-button>
    </div>
  `,
}

export const WithAction: Story = {
  render: () => html`
    <sys-button
      @click=${() => {
        SysToastProvider.show({
          message: 'Item deleted.',
          variant: 'info',
          action: {
            text: 'Undo',
            callback: () => {
              SysToastProvider.show({ message: 'Item restored!', variant: 'success' })
            },
          },
        })
      }}
    >
      Delete Item
    </sys-button>
  `,
}

export const AutoDismiss: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Disappears in 2 seconds', variant: 'info', duration: 2000 })
        }}
      >
        2s Duration
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Disappears in 5 seconds (default)', variant: 'info', duration: 5000 })
        }}
      >
        5s Duration
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Disappears in 10 seconds', variant: 'info', duration: 10000 })
        }}
      >
        10s Duration
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'This toast stays until dismissed manually.', variant: 'warning', duration: 0 })
        }}
      >
        Persistent
      </sys-button>
    </div>
  `,
}

export const Stacking: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem;">
      <sys-button
        variant="primary"
        @click=${() => {
          const variants = ['info', 'success', 'warning', 'error'] as const
          const messages = [
            'First notification',
            'Second notification',
            'Third notification',
            'Fourth notification',
          ]
          variants.forEach((variant, i) => {
            setTimeout(() => {
              SysToastProvider.show({ message: messages[i], variant, duration: 8000 })
            }, i * 300)
          })
        }}
      >
        Show Multiple Toasts
      </sys-button>
    </div>
  `,
}

export const ProgressBar: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Uploading file...', variant: 'info', duration: 8000 })
        }}
      >
        Toast with Progress
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({ message: 'Task completed!', variant: 'success', duration: 5000 })
        }}
      >
        Success with Progress
      </sys-button>
    </div>
  `,
}

export const ReadingTime: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({
            message: 'Short message.',
            variant: 'info',
            duration: 6000,
          })
        }}
      >
        Short Message
      </sys-button>
      <sys-button
        variant="secondary"
        @click=${() => {
          SysToastProvider.show({
            message: 'This is a longer message that contains multiple words and should have a longer duration to allow the user enough time to read the entire content before it disappears from the screen.',
            variant: 'info',
            duration: 12000,
          })
        }}
      >
        Long Message (auto longer)
      </sys-button>
    </div>
  `,
}

export const Positions: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(3, auto); gap: 1rem; justify-content: center;">
      ${(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'] as const).map(
        (position) => html`
          <sys-button
            variant="secondary"
            size="sm"
            @click=${() => {
              // Remove existing provider and create one at the desired position
              const existing = document.querySelector('sys-toast-provider')
              if (existing) existing.remove()
              const provider = document.createElement('sys-toast-provider') as any
              provider.position = position
              document.body.appendChild(provider)
              provider.addToast({ message: `Toast at ${position}`, variant: 'info', duration: 3000 })
            }}
          >
            ${position}
          </sys-button>
        `,
      )}
    </div>
  `,
}
