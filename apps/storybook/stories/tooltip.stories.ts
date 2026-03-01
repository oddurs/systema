import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import '@systema/icons'

const meta: Meta = {
  title: 'Components/Tooltip',
  component: 'sys-tooltip',
  argTypes: {
    placement: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      description: 'Placement of the tooltip relative to the trigger',
    },
    content: {
      control: 'text',
      description: 'Text content of the tooltip',
    },
    showDelay: {
      control: 'number',
      description: 'Delay before showing the tooltip (ms)',
    },
    hideDelay: {
      control: 'number',
      description: 'Delay before hiding the tooltip (ms)',
    },
    interactive: {
      control: 'boolean',
      description: 'Whether the tooltip is interactive (hoverable)',
    },
    warmup: {
      control: 'number',
      description: 'Warmup period for instant show on sequential hovers (ms)',
    },
    cooldown: {
      control: 'number',
      description: 'Cooldown period after warmup expires (ms)',
    },
  },
  args: {
    placement: 'top',
    content: 'Tooltip text',
    showDelay: 200,
    hideDelay: 0,
    interactive: false,
    warmup: 1000,
    cooldown: 1000,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <div style="display: flex; justify-content: center; padding: 4rem 2rem;">
      <sys-tooltip placement=${args.placement} content=${args.content} show-delay=${args.showDelay} hide-delay=${args.hideDelay}>
        <sys-button>Hover me</sys-button>
      </sys-tooltip>
    </div>
  `,
}

export const Placements: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; justify-content: center; padding: 4rem 2rem; flex-wrap: wrap;">
      <sys-tooltip placement="top" content="Top tooltip">
        <sys-button variant="secondary">Top</sys-button>
      </sys-tooltip>
      <sys-tooltip placement="bottom" content="Bottom tooltip">
        <sys-button variant="secondary">Bottom</sys-button>
      </sys-tooltip>
      <sys-tooltip placement="left" content="Left tooltip">
        <sys-button variant="secondary">Left</sys-button>
      </sys-tooltip>
      <sys-tooltip placement="right" content="Right tooltip">
        <sys-button variant="secondary">Right</sys-button>
      </sys-tooltip>
    </div>
  `,
}

export const WithDelay: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; justify-content: center; padding: 4rem 2rem; flex-wrap: wrap;">
      <sys-tooltip placement="top" content="No delay" show-delay=${0}>
        <sys-button variant="secondary" size="sm">0ms delay</sys-button>
      </sys-tooltip>
      <sys-tooltip placement="top" content="Default delay" show-delay=${200}>
        <sys-button variant="secondary" size="sm">200ms delay</sys-button>
      </sys-tooltip>
      <sys-tooltip placement="top" content="Long delay" show-delay=${500}>
        <sys-button variant="secondary" size="sm">500ms delay</sys-button>
      </sys-tooltip>
      <sys-tooltip placement="top" content="Very long delay" show-delay=${1000}>
        <sys-button variant="secondary" size="sm">1000ms delay</sys-button>
      </sys-tooltip>
    </div>
  `,
}

export const RichContent: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 4rem 2rem;">
      <sys-tooltip placement="bottom">
        <sys-button>Hover for details</sys-button>
        <div slot="content">
          <strong>Keyboard shortcut</strong>
          <br />
          <kbd style="padding: 0.125rem 0.375rem; border-radius: 3px; font-size: 0.75rem; border: 1px solid currentColor; opacity: 0.6;">Ctrl+S</kbd>
          to save
        </div>
      </sys-tooltip>
    </div>
  `,
}

export const OnButton: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; justify-content: center; padding: 4rem 2rem;">
      <sys-tooltip content="Save changes">
        <sys-button variant="primary">
          <sys-icon slot="icon-start" name="check"></sys-icon>
          Save
        </sys-button>
      </sys-tooltip>
      <sys-tooltip content="Delete item">
        <sys-button variant="danger">
          <sys-icon slot="icon-start" name="trash"></sys-icon>
          Delete
        </sys-button>
      </sys-tooltip>
      <sys-tooltip content="This action is unavailable">
        <sys-button variant="secondary" disabled>Disabled</sys-button>
      </sys-tooltip>
    </div>
  `,
}

export const OnIcon: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; align-items: center; justify-content: center; padding: 4rem 2rem;">
      <sys-tooltip content="Home">
        <sys-button variant="ghost" aria-label="Home">
          <sys-icon slot="icon-start" name="home"></sys-icon>
        </sys-button>
      </sys-tooltip>
      <sys-tooltip content="Settings">
        <sys-button variant="ghost" aria-label="Settings">
          <sys-icon slot="icon-start" name="settings"></sys-icon>
        </sys-button>
      </sys-tooltip>
      <sys-tooltip content="Notifications">
        <sys-button variant="ghost" aria-label="Notifications">
          <sys-icon slot="icon-start" name="bell"></sys-icon>
        </sys-button>
      </sys-tooltip>
      <sys-tooltip content="Search">
        <sys-button variant="ghost" aria-label="Search">
          <sys-icon slot="icon-start" name="search"></sys-icon>
        </sys-button>
      </sys-tooltip>
    </div>
  `,
}

export const InteractiveMode: Story = {
  render: () => html`
    <div style="display: flex; justify-content: center; padding: 4rem 2rem;">
      <sys-tooltip placement="bottom" interactive>
        <sys-button>Hover for interactive tooltip</sys-button>
        <div slot="content" style="display: flex; flex-direction: column; gap: 0.5rem;">
          <strong>Interactive Tooltip</strong>
          <p style="margin: 0;">You can hover over this tooltip and interact with its content.</p>
          <a href="#" style="color: inherit;">Learn more</a>
        </div>
      </sys-tooltip>
    </div>
  `,
}

export const WarmupCooldown: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; justify-content: center; padding: 4rem 2rem; flex-wrap: wrap;">
      <p style="width: 100%; text-align: center; margin: 0; font-size: 0.875rem; color: gray;">
        Hover the first button, then quickly move to the next. The second tooltip appears instantly (warmup). After a pause, the delay resets (cooldown).
      </p>
      <sys-tooltip content="First tooltip" warmup=${1000} cooldown=${1000}>
        <sys-button variant="secondary">First</sys-button>
      </sys-tooltip>
      <sys-tooltip content="Second tooltip" warmup=${1000} cooldown=${1000}>
        <sys-button variant="secondary">Second</sys-button>
      </sys-tooltip>
      <sys-tooltip content="Third tooltip" warmup=${1000} cooldown=${1000}>
        <sys-button variant="secondary">Third</sys-button>
      </sys-tooltip>
    </div>
  `,
}
