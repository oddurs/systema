import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Avatar',
  component: 'sys-avatar',
  argTypes: {
    name: {
      control: 'text',
      description: 'Name used for initials and color generation',
    },
    src: {
      control: 'text',
      description: 'Image URL',
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
      description: 'Avatar size',
    },
    shape: {
      control: 'select',
      options: ['circle', 'square'],
      description: 'Avatar shape',
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'offline', 'busy', 'away'],
      description: 'Status indicator',
    },
  },
  args: {
    size: 'md',
    shape: 'circle',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-avatar
      size=${args.size}
      shape=${args.shape}
    ></sys-avatar>
  `,
}

export const WithImage: Story = {
  render: (args) => html`
    <sys-avatar
      src=${args.src}
      name=${args.name}
      size=${args.size}
      shape=${args.shape}
    ></sys-avatar>
  `,
  args: {
    src: 'https://i.pravatar.cc/150?u=jane',
    name: 'Jane Doe',
  },
}

export const WithInitials: Story = {
  render: (args) => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-avatar name="John Smith" size=${args.size}></sys-avatar>
      <sys-avatar name="Alice" size=${args.size}></sys-avatar>
      <sys-avatar name="Mary Jane Watson" size=${args.size}></sys-avatar>
      <sys-avatar name="Bob Ross" size=${args.size}></sys-avatar>
      <sys-avatar name="Kenji Tanaka" size=${args.size}></sys-avatar>
    </div>
  `,
}

export const FallbackChain: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-avatar src="https://i.pravatar.cc/150?u=valid" name="Valid Image"></sys-avatar>
      <sys-avatar src="https://broken.example/nope.jpg" name="Broken Image"></sys-avatar>
      <sys-avatar name="Initials Only"></sys-avatar>
      <sys-avatar></sys-avatar>
    </div>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-avatar name="XS User" size="xs"></sys-avatar>
      <sys-avatar name="SM User" size="sm"></sys-avatar>
      <sys-avatar name="MD User" size="md"></sys-avatar>
      <sys-avatar name="LG User" size="lg"></sys-avatar>
      <sys-avatar name="XL User" size="xl"></sys-avatar>
      <sys-avatar name="2XL User" size="2xl"></sys-avatar>
    </div>
  `,
}

export const Shapes: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-avatar name="Circle" shape="circle"></sys-avatar>
      <sys-avatar name="Square" shape="square"></sys-avatar>
      <sys-avatar name="Circle" shape="circle" src="https://i.pravatar.cc/150?u=circle"></sys-avatar>
      <sys-avatar name="Square" shape="square" src="https://i.pravatar.cc/150?u=square"></sys-avatar>
    </div>
  `,
}

export const StatusIndicator: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-avatar name="Online User" status="online"></sys-avatar>
      <sys-avatar name="Offline User" status="offline"></sys-avatar>
      <sys-avatar name="Busy User" status="busy"></sys-avatar>
      <sys-avatar name="Away User" status="away"></sys-avatar>
    </div>
  `,
}

export const AvatarGroup: Story = {
  render: () => html`
    <sys-avatar-group>
      <sys-avatar name="Alice Brown"></sys-avatar>
      <sys-avatar name="Bob Clark"></sys-avatar>
      <sys-avatar name="Carol Davis"></sys-avatar>
    </sys-avatar-group>
  `,
}

export const OverflowGroup: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">max=3 (shows +3 overflow)</p>
        <sys-avatar-group max="3">
          <sys-avatar name="Alice Brown"></sys-avatar>
          <sys-avatar name="Bob Clark"></sys-avatar>
          <sys-avatar name="Carol Davis"></sys-avatar>
          <sys-avatar name="Dan Evans"></sys-avatar>
          <sys-avatar name="Eve Foster"></sys-avatar>
          <sys-avatar name="Frank Green"></sys-avatar>
        </sys-avatar-group>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">max=5 (shows +3 overflow)</p>
        <sys-avatar-group max="5">
          <sys-avatar name="Alice Brown"></sys-avatar>
          <sys-avatar name="Bob Clark"></sys-avatar>
          <sys-avatar name="Carol Davis"></sys-avatar>
          <sys-avatar name="Dan Evans"></sys-avatar>
          <sys-avatar name="Eve Foster"></sys-avatar>
          <sys-avatar name="Frank Green"></sys-avatar>
          <sys-avatar name="Grace Hill"></sys-avatar>
          <sys-avatar name="Henry Irwin"></sys-avatar>
        </sys-avatar-group>
      </div>
    </div>
  `,
}

export const WithBadge: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; align-items: center;">
      <div style="position: relative; display: inline-flex;">
        <sys-avatar name="Alice Brown" size="lg"></sys-avatar>
        <sys-badge position="top-right" variant="error" dot></sys-badge>
      </div>
      <div style="position: relative; display: inline-flex;">
        <sys-avatar name="Bob Clark" size="lg" src="https://i.pravatar.cc/150?u=bob"></sys-avatar>
        <sys-badge position="top-right" variant="error">3</sys-badge>
      </div>
      <div style="position: relative; display: inline-flex;">
        <sys-avatar name="Carol Davis" size="xl"></sys-avatar>
        <sys-badge position="bottom-right" variant="success" dot></sys-badge>
      </div>
    </div>
  `,
}

export const ImageLoading: Story = {
  render: () => html`
    <div style="display: flex; gap: 1rem; align-items: center;">
      <sys-avatar src="https://i.pravatar.cc/150?u=valid1" name="Valid Image"></sys-avatar>
      <sys-avatar src="https://broken.example/404.jpg" name="Broken Fallback"></sys-avatar>
      <sys-avatar name="No Image"></sys-avatar>
      <sys-avatar></sys-avatar>
    </div>
  `,
}

export const GroupSizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Small avatars</p>
        <sys-avatar-group>
          <sys-avatar name="Alice" size="sm"></sys-avatar>
          <sys-avatar name="Bob" size="sm"></sys-avatar>
          <sys-avatar name="Carol" size="sm"></sys-avatar>
        </sys-avatar-group>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Large avatars</p>
        <sys-avatar-group>
          <sys-avatar name="Alice" size="lg"></sys-avatar>
          <sys-avatar name="Bob" size="lg"></sys-avatar>
          <sys-avatar name="Carol" size="lg"></sys-avatar>
        </sys-avatar-group>
      </div>
    </div>
  `,
}
