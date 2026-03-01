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
        const btn = e.currentTarget as HTMLElement
        const dialog = btn.nextElementSibling as any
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
      <h3 slot="header">Dialog Title</h3>
      <p>This is the dialog content. Click the close button or press Escape to dismiss.</p>
    </sys-dialog>
  `,
}

export const Modal: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Modal Dialog
    </sys-button>
    <sys-dialog label="Modal dialog">
      <h3 slot="header">Modal Dialog</h3>
      <p>This dialog has a backdrop overlay. Clicking the backdrop or pressing Escape will close it.</p>
    </sys-dialog>
  `,
}

export const NonModal: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.show()
      }}
    >
      Open Non-Modal Dialog
    </sys-button>
    <sys-dialog label="Non-modal dialog">
      <h3 slot="header">Non-Modal Dialog</h3>
      <p>This dialog opens without a backdrop. You can still interact with the page behind it.</p>
    </sys-dialog>
  `,
}

export const WithHeader: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Dialog
    </sys-button>
    <sys-dialog label="Dialog with header">
      <h3 slot="header">Custom Header Content</h3>
      <p>This dialog has a header slot with a title.</p>
    </sys-dialog>
  `,
}

export const WithFooter: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Dialog
    </sys-button>
    <sys-dialog label="Dialog with footer">
      <h3 slot="header">Dialog with Footer</h3>
      <p>This dialog has a footer section below the body content.</p>
      <div slot="footer" style="display: flex; justify-content: flex-end; gap: 0.5rem;">
        <span>Footer content goes here</span>
      </div>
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
      <h3 slot="header">Confirm Action</h3>
      <p>Are you sure you want to proceed? This action cannot be undone.</p>
      <div slot="footer" style="display: flex; justify-content: flex-end; gap: 0.5rem;">
        <sys-button
          variant="secondary"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('cancel')
          }}
        >
          Cancel
        </sys-button>
        <sys-button
          variant="primary"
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

export const CloseOnEscape: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem;">
      <div>
        <sys-button
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
            dialog.showModal()
          }}
        >
          Escape Enabled
        </sys-button>
        <sys-dialog close-on-escape label="Escape enabled">
          <h3 slot="header">Escape Enabled</h3>
          <p>Press Escape to close this dialog.</p>
        </sys-dialog>
      </div>
      <div>
        <sys-button
          variant="secondary"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
            dialog.showModal()
          }}
        >
          Escape Disabled
        </sys-button>
        <sys-dialog .closeOnEscape=${false} label="Escape disabled">
          <h3 slot="header">Escape Disabled</h3>
          <p>Pressing Escape will not close this dialog. Use the close button instead.</p>
        </sys-dialog>
      </div>
    </div>
  `,
}

export const CloseOnBackdrop: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem;">
      <div>
        <sys-button
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
            dialog.showModal()
          }}
        >
          Backdrop Close Enabled
        </sys-button>
        <sys-dialog close-on-backdrop label="Backdrop close enabled">
          <h3 slot="header">Backdrop Close Enabled</h3>
          <p>Click the backdrop to close this dialog.</p>
        </sys-dialog>
      </div>
      <div>
        <sys-button
          variant="secondary"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
            dialog.showModal()
          }}
        >
          Backdrop Close Disabled
        </sys-button>
        <sys-dialog .closeOnBackdrop=${false} label="Backdrop close disabled">
          <h3 slot="header">Backdrop Close Disabled</h3>
          <p>Clicking the backdrop will not close this dialog. Use the close button instead.</p>
        </sys-dialog>
      </div>
    </div>
  `,
}

export const CustomContent: Story = {
  render: () => html`
    <sys-button
      @click=${(e: Event) => {
        const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
        dialog.showModal()
      }}
    >
      Open Custom Content
    </sys-button>
    <sys-dialog label="Custom content dialog">
      <h3 slot="header">User Profile</h3>
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="width: 48px; height: 48px; border-radius: 50%; background: var(--sys-color-primary, #6366f1); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">JD</div>
          <div>
            <div style="font-weight: 600;">Jane Doe</div>
            <div style="font-size: 0.875rem; opacity: 0.7;">jane@example.com</div>
          </div>
        </div>
        <p style="margin: 0;">Member since January 2024. Active contributor with 42 projects.</p>
      </div>
      <div slot="footer" style="display: flex; justify-content: flex-end; gap: 0.5rem;">
        <sys-button
          variant="secondary"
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
      <h3 slot="header">Outer Dialog</h3>
      <p>This is the outer dialog. Click below to open a nested dialog on top.</p>
      <sys-button
        variant="secondary"
        @click=${(e: Event) => {
          const inner = (e.currentTarget as HTMLElement).nextElementSibling as any
          inner.showModal()
        }}
      >
        Open Inner Dialog
      </sys-button>
      <sys-dialog label="Inner dialog">
        <h3 slot="header">Inner Dialog</h3>
        <p>This is a nested dialog displayed on top of the outer one.</p>
        <div slot="footer" style="display: flex; justify-content: flex-end;">
          <sys-button
            variant="primary"
            @click=${(e: Event) => {
              const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
              dialog.close()
            }}
          >
            Close Inner
          </sys-button>
        </div>
      </sys-dialog>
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
    <sys-dialog deny-close label="Deny close dialog">
      <h3 slot="header">Unsaved Changes</h3>
      <p>You have unsaved changes. Trying to close will play a deny animation. Use the explicit buttons to dismiss.</p>
      <div slot="footer" style="display: flex; justify-content: flex-end; gap: 0.5rem;">
        <sys-button
          variant="secondary"
          @click=${(e: Event) => {
            const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
            dialog.close('discard')
          }}
        >
          Discard
        </sys-button>
        <sys-button
          variant="primary"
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

export const SizePresets: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
      ${(['sm', 'md', 'lg', 'xl', 'full'] as const).map(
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
            <h3 slot="header">${size.toUpperCase()} Dialog</h3>
            <p>This dialog uses the "${size}" size preset.</p>
            <div slot="footer" style="display: flex; justify-content: flex-end;">
              <sys-button
                variant="primary"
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
