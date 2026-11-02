import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Dialog',
  component: 'sys-dialog',
  argTypes: {
    modal: {
      control: 'boolean',
      description: 'Whether the dialog opens as modal (with backdrop)',
    },
    closeOnEscape: {
      control: 'boolean',
      description: 'Whether pressing Escape closes the dialog',
    },
    closeOnBackdrop: {
      control: 'boolean',
      description: 'Whether clicking the backdrop closes the dialog',
    },
    label: {
      control: 'text',
      description: 'Accessible label for the dialog',
    },
    denyClose: {
      control: 'boolean',
      description: 'Prevent closing and play deny animation instead',
    },
    size: {
      control: 'select',
      options: [undefined, 'sm', 'md', 'lg', 'xl', 'full'],
      description: 'Dialog size preset',
    },
  },
  args: {
    modal: true,
    closeOnEscape: true,
    closeOnBackdrop: true,
    denyClose: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Dialog
    </sys-button>
    <sys-dialog
      ?close-on-escape=${args.closeOnEscape}
      ?close-on-backdrop=${args.closeOnBackdrop}
      label="Example dialog"
    >
      <span slot="header">Getting started</span>
      <p>Welcome to Systema. This dialog uses balanced spacing with a compact header and refined close button.</p>
    </sys-dialog>
  `,
}

export const WithActions: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Dialog
    </sys-button>
    <sys-dialog label="Confirm action">
      <span slot="header">Confirm action</span>
      <p>Are you sure you want to proceed? This action cannot be undone.</p>
      <div slot="footer">
        <sys-button
          variant="ghost"
          size="sm"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('cancel')
          }}
        >
          Cancel
        </sys-button>
        <sys-button
          variant="primary"
          size="sm"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('confirm')
          }}
        >
          Confirm
        </sys-button>
      </div>
    </sys-dialog>
  `,
}

export const NonModal: Story = {
  render: () => html`
    <sys-button
      variant="secondary"
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.show()
      }}
    >
      Open Non-Modal
    </sys-button>
    <sys-dialog label="Non-modal dialog">
      <span slot="header">Non-modal dialog</span>
      <p>Opens without a backdrop. You can still interact with the page behind it.</p>
    </sys-dialog>
  `,
}

export const DenyClose: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Deny-Close Dialog
    </sys-button>
    <sys-dialog deny-close label="Unsaved changes">
      <span slot="header">Unsaved changes</span>
      <p>You have unsaved changes. Attempting to close will play a deny animation. Use the buttons below to dismiss.</p>
      <div slot="footer">
        <sys-button
          variant="ghost"
          size="sm"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('discard')
          }}
        >
          Discard
        </sys-button>
        <sys-button
          variant="primary"
          size="sm"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('save')
          }}
        >
          Save
        </sys-button>
      </div>
    </sys-dialog>
  `,
}

export const Nested: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Outer Dialog
    </sys-button>
    <sys-dialog label="Outer dialog">
      <span slot="header">Outer dialog</span>
      <p>Click below to open a nested dialog on top of this one.</p>
      <sys-button
        variant="secondary"
        size="sm"
        @click=${(e: Event) => {
          const inner = (e.currentTarget as HTMLElement).nextElementSibling as any
          inner.showModal()
        }}
      >
        Open Inner Dialog
      </sys-button>
      <sys-dialog label="Inner dialog">
        <span slot="header">Inner dialog</span>
        <p>A nested dialog displayed on top of the outer one.</p>
        <div slot="footer">
          <sys-button
            variant="primary"
            size="sm"
            @click=${(e: Event) => {
              const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
              dialog.close()
            }}
          >
            Close
          </sys-button>
        </div>
      </sys-dialog>
    </sys-dialog>
  `,
}

export const SizePresets: Story = {
  render: () => html`
    <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
      ${(['sm', 'md', 'lg', 'xl'] as const).map(
        (size) => html`
          <sys-button
            variant="secondary"
            size="sm"
            @click=${(e: Event) => {
              const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
              dialog.showModal()
            }}
          >
            ${size}
          </sys-button>
          <sys-dialog size=${size} label="${size} dialog">
            <span slot="header">${size.charAt(0).toUpperCase() + size.slice(1)} dialog</span>
            <p>This dialog uses the "${size}" size preset.</p>
            <div slot="footer">
              <sys-button
                variant="primary"
                size="sm"
                @click=${(e: Event) => {
                  const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
                  dialog.close()
                }}
              >
                Close
              </sys-button>
            </div>
          </sys-dialog>
        `,
      )}
    </div>
  `,
}

export const ScrollableContent: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Scrollable Dialog
    </sys-button>
    <sys-dialog size="sm" label="Terms of service">
      <span slot="header">Terms of service</span>
      ${Array.from({ length: 12 }, (_, i) => html`
        <p>Section ${i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
      `)}
      <div slot="footer">
        <sys-button
          variant="ghost"
          size="sm"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('decline')
          }}
        >
          Decline
        </sys-button>
        <sys-button
          variant="primary"
          size="sm"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('accept')
          }}
        >
          Accept
        </sys-button>
      </div>
    </sys-dialog>
  `,
}
