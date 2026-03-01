import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Skeleton',
  component: 'sys-skeleton',
  argTypes: {
    shape: {
      control: 'select',
      options: ['text', 'circular', 'rectangular'],
      description: 'Shape of the skeleton placeholder',
    },
    animation: {
      control: 'select',
      options: ['pulse', 'wave', 'none'],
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
    <sys-skeleton shape="circular"></sys-skeleton>
  `,
}

export const Rectangular: Story = {
  render: () => html`
    <sys-skeleton shape="rectangular"></sys-skeleton>
  `,
}

export const WaveAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-skeleton animation="wave"></sys-skeleton>
      <sys-skeleton animation="wave" shape="circular"></sys-skeleton>
      <sys-skeleton animation="wave" shape="rectangular"></sys-skeleton>
    </div>
  `,
}

export const NoAnimation: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-skeleton animation="none"></sys-skeleton>
      <sys-skeleton animation="none" shape="circular"></sys-skeleton>
      <sys-skeleton animation="none" shape="rectangular"></sys-skeleton>
    </div>
  `,
}

export const CustomDimensions: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <sys-skeleton width="200px" height="20px"></sys-skeleton>
      <sys-skeleton shape="circular" width="64px" height="64px"></sys-skeleton>
      <sys-skeleton shape="rectangular" width="300px" height="150px"></sys-skeleton>
    </div>
  `,
}

export const CardSkeleton: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px; padding: 1rem; border: 1px solid var(--sys-color-border-default, #e0e0e0); border-radius: 0.5rem;">
      <sys-skeleton shape="rectangular" height="180px"></sys-skeleton>
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <sys-skeleton shape="circular" width="40px" height="40px"></sys-skeleton>
        <div style="flex: 1; display: flex; flex-direction: column; gap: 0.5rem;">
          <sys-skeleton width="60%"></sys-skeleton>
          <sys-skeleton width="40%" height="0.75em"></sys-skeleton>
        </div>
      </div>
      <sys-skeleton shape="text" .lines=${3}></sys-skeleton>
    </div>
  `,
}
