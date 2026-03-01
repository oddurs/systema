import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Popover',
  component: 'sys-popover',
  argTypes: {
    placement: {
      control: 'select',
      options: [
        'top', 'top-start', 'top-end',
        'bottom', 'bottom-start', 'bottom-end',
        'left', 'left-start', 'left-end',
        'right', 'right-start', 'right-end',
      ],
      description: 'Placement of the popover relative to the trigger',
    },
    trigger: {
      control: 'select',
      options: ['click', 'hover', 'manual'],
      description: 'How the popover is triggered',
    },
    offset: {
      control: 'number',
      description: 'Offset distance from the trigger element (px)',
    },
  },
  args: {
    placement: 'top',
    trigger: 'click',
    offset: 8,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement=${args.placement} trigger=${args.trigger} offset=${args.offset}>
        <sys-button slot="trigger">Toggle Popover</sys-button>
        <div style="padding: 1rem;">
          <p style="margin: 0;">Popover content</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const Placements: Story = {
  render: () => html`
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; padding: 6rem 2rem; justify-items: center;">
      ${(['top-start', 'top', 'top-end', 'left-start', 'left', 'left-end', 'right-start', 'right', 'right-end', 'bottom-start', 'bottom', 'bottom-end'] as const).map(
        (placement) => html`
          <sys-popover placement=${placement} trigger="click">
            <sys-button slot="trigger" variant="secondary" size="sm">${placement}</sys-button>
            <div style="padding: 0.75rem;">
              <p style="margin: 0; white-space: nowrap;">Placement: ${placement}</p>
            </div>
          </sys-popover>
        `,
      )}
    </div>
  `,
}

export const ClickTrigger: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="click">
        <sys-button slot="trigger">Click Me</sys-button>
        <div style="padding: 1rem;">
          <p style="margin: 0;">This popover opens on click. Click the button again or click outside to close.</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const HoverTrigger: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="hover">
        <sys-button slot="trigger" variant="secondary">Hover Me</sys-button>
        <div style="padding: 1rem;">
          <p style="margin: 0;">This popover opens on hover. Move the mouse away to close.</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const ManualTrigger: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; justify-content: center; padding: 6rem 2rem;">
      <sys-button
        @click=${(e: Event) => {
          const popover = (e.currentTarget as HTMLElement).nextElementSibling as any
          popover.toggle()
        }}
      >
        Toggle Popover
      </sys-button>
      <sys-popover placement="bottom" trigger="manual">
        <div style="padding: 1rem;">
          <p style="margin: 0;">This popover is controlled manually. Use the button to toggle it.</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const WithArrow: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="click">
        <sys-button slot="trigger">With Arrow</sys-button>
        <div style="padding: 1rem;">
          <p style="margin: 0;">This popover has an arrow pointing to the trigger element.</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const LightDismiss: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="click">
        <sys-button slot="trigger">Open Popover</sys-button>
        <div style="padding: 1rem;">
          <p style="margin: 0;">Click outside this popover to close it (light dismiss).</p>
          <p style="margin: 0.5rem 0 0;">The Popover API handles this natively.</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const Offset: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="click" offset=${0}>
        <sys-button slot="trigger" variant="secondary" size="sm">0px</sys-button>
        <div style="padding: 0.75rem;">
          <p style="margin: 0;">Offset: 0px</p>
        </div>
      </sys-popover>
      <sys-popover placement="bottom" trigger="click" offset=${8}>
        <sys-button slot="trigger" variant="secondary" size="sm">8px</sys-button>
        <div style="padding: 0.75rem;">
          <p style="margin: 0;">Offset: 8px (default)</p>
        </div>
      </sys-popover>
      <sys-popover placement="bottom" trigger="click" offset=${16}>
        <sys-button slot="trigger" variant="secondary" size="sm">16px</sys-button>
        <div style="padding: 0.75rem;">
          <p style="margin: 0;">Offset: 16px</p>
        </div>
      </sys-popover>
      <sys-popover placement="bottom" trigger="click" offset=${32}>
        <sys-button slot="trigger" variant="secondary" size="sm">32px</sys-button>
        <div style="padding: 0.75rem;">
          <p style="margin: 0;">Offset: 32px</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const HoverBridge: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="hover" offset=${16}>
        <sys-button slot="trigger" variant="secondary">Hover with Bridge</sys-button>
        <div style="padding: 1rem; min-width: 200px;">
          <p style="margin: 0 0 0.5rem; font-weight: 600;">Hover Bridge Demo</p>
          <p style="margin: 0;">Move your mouse from the button to this popover. The invisible hover bridge keeps it open during the gap.</p>
        </div>
      </sys-popover>
    </div>
  `,
}

export const CollisionDetection: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        The popover auto-flips to avoid going off-screen. Try opening the popover near the edges.
      </p>
      <div style="display: flex; gap: 2rem;">
        <sys-popover placement="top" trigger="click">
          <sys-button slot="trigger" variant="secondary" size="sm">Top (flips if needed)</sys-button>
          <div style="padding: 0.75rem;">
            <p style="margin: 0;">Preferred placement: top. Flips to bottom if not enough space.</p>
          </div>
        </sys-popover>
        <sys-popover placement="bottom" trigger="click">
          <sys-button slot="trigger" variant="secondary" size="sm">Bottom</sys-button>
          <div style="padding: 0.75rem;">
            <p style="margin: 0;">Preferred placement: bottom. Flips to top if not enough space.</p>
          </div>
        </sys-popover>
      </div>
    </div>
  `,
}

export const RichContent: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 6rem 2rem;">
      <sys-popover placement="bottom" trigger="click">
        <sys-button slot="trigger">User Menu</sys-button>
        <div style="padding: 1rem; min-width: 200px;">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
            <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--sys-color-primary, #6366f1); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">JD</div>
            <div>
              <div style="font-weight: 600;">Jane Doe</div>
              <div style="font-size: 0.75rem; opacity: 0.7;">jane@example.com</div>
            </div>
          </div>
          <hr style="margin: 0.5rem 0; border: none; border-top: 1px solid currentColor; opacity: 0.15;" />
          <nav style="display: flex; flex-direction: column; gap: 0.25rem;">
            <a href="#" style="padding: 0.375rem 0.5rem; border-radius: 4px; text-decoration: none; color: inherit;">Profile</a>
            <a href="#" style="padding: 0.375rem 0.5rem; border-radius: 4px; text-decoration: none; color: inherit;">Settings</a>
            <a href="#" style="padding: 0.375rem 0.5rem; border-radius: 4px; text-decoration: none; color: inherit;">Sign out</a>
          </nav>
        </div>
      </sys-popover>
    </div>
  `,
}
