import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Skeleton',
  component: 'sys-skeleton',
  argTypes: {
    shape: {
      control: 'select',
      options: ['text', 'circle', 'rectangle'],
      description: 'Shape of the skeleton placeholder',
    },
    animation: {
      control: 'select',
      options: ['pulse', 'sheen', 'none'],
      description: 'Animation style',
    },
    width: {
      control: 'text',
      description: 'Custom width (CSS value)',
    },
    height: {
      control: 'text',
      description: 'Custom height (CSS value)',
    },
    lines: {
      control: 'number',
      description: 'Number of text lines (text shape only)',
    },
    label: {
      control: 'text',
      description: 'Accessible label for the skeleton',
    },
  },
  args: {
    shape: 'text',
    animation: 'pulse',
    lines: 1,
    label: 'Loading',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-skeleton
      shape=${args.shape}
      animation=${args.animation}
      .lines=${args.lines}
      label=${args.label}
    ></sys-skeleton>
  `,
}

export const TextLines: Story = {
  render: () => html`
    <sys-skeleton shape="text" .lines=${4}></sys-skeleton>
  `,
}

export const Circular: Story = {
  render: () => html`
    <sys-skeleton shape="circle"></sys-skeleton>
  `,
}

export const Rectangular: Story = {
  render: () => html`
    <sys-skeleton shape="rectangle"></sys-skeleton>
  `,
}

export const PulseAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">Pulse mode: a gentle fade in/out.</p>
      <sys-skeleton animation="pulse"></sys-skeleton>
      <sys-skeleton animation="pulse" shape="circle"></sys-skeleton>
      <sys-skeleton animation="pulse" shape="rectangle"></sys-skeleton>
    </div>
  `,
}

export const SheenAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">Sheen mode: a shimmer sweep across the surface.</p>
      <sys-skeleton animation="sheen"></sys-skeleton>
      <sys-skeleton animation="sheen" shape="circle"></sys-skeleton>
      <sys-skeleton animation="sheen" shape="rectangle"></sys-skeleton>
    </div>
  `,
}

export const NoAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-skeleton animation="none"></sys-skeleton>
      <sys-skeleton animation="none" shape="circle"></sys-skeleton>
      <sys-skeleton animation="none" shape="rectangle"></sys-skeleton>
    </div>
  `,
}

export const TextShape: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Single line</p>
        <sys-skeleton shape="text"></sys-skeleton>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Multiple lines (paragraph)</p>
        <sys-skeleton shape="text" .lines=${4}></sys-skeleton>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Custom width lines</p>
        <sys-skeleton shape="text" width="75%"></sys-skeleton>
      </div>
    </div>
  `,
}

export const CustomDimensions: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-skeleton width="200px" height="20px"></sys-skeleton>
      <sys-skeleton shape="circle" width="64px" height="64px"></sys-skeleton>
      <sys-skeleton shape="rectangle" width="300px" height="150px"></sys-skeleton>
    </div>
  `,
}

export const CardSkeleton: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px; padding: 1rem; border: 1px solid var(--sys-color-border-default, #e0e0e0); border-radius: 0.5rem;">
      <sys-skeleton shape="rectangle" height="180px"></sys-skeleton>
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <sys-skeleton shape="circle" width="40px" height="40px"></sys-skeleton>
        <div style="flex: 1; display: flex; flex-direction: column; gap: 0.5rem;">
          <sys-skeleton width="60%"></sys-skeleton>
          <sys-skeleton width="40%" height="0.75em"></sys-skeleton>
        </div>
      </div>
      <sys-skeleton shape="text" .lines=${3}></sys-skeleton>
    </div>
  `,
}
