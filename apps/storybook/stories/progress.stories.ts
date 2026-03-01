import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Progress',
  component: 'sys-progress',
  argTypes: {
    variant: {
      control: 'select',
      options: ['linear', 'circular'],
      description: 'Progress indicator variant',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Progress size',
    },
    value: {
      control: 'number',
      description: 'Current value (omit for indeterminate)',
    },
    min: {
      control: 'number',
      description: 'Minimum value',
    },
    max: {
      control: 'number',
      description: 'Maximum value',
    },
    showLabel: {
      control: 'boolean',
      description: 'Whether to show the label',
    },
    label: {
      control: 'text',
      description: 'Custom label text',
    },
    labelPosition: {
      control: 'select',
      options: ['bottom', 'side'],
      description: 'Position of the label relative to the progress bar',
    },
  },
  args: {
    variant: 'linear',
    size: 'md',
    value: 50,
    min: 0,
    max: 100,
    showLabel: false,
    labelPosition: 'bottom',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-progress
      variant=${args.variant}
      size=${args.size}
      value=${args.value}
      min=${args.min}
      max=${args.max}
      ?show-label=${args.showLabel}
    ></sys-progress>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Small</p>
        <sys-progress size="sm" value="60"></sys-progress>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Medium (default)</p>
        <sys-progress size="md" value="60"></sys-progress>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Large</p>
        <sys-progress size="lg" value="60"></sys-progress>
      </div>
    </div>
  `,
}

export const DeterminateValues: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
      <sys-progress value="0" show-label></sys-progress>
      <sys-progress value="25" show-label></sys-progress>
      <sys-progress value="50" show-label></sys-progress>
      <sys-progress value="75" show-label></sys-progress>
      <sys-progress value="100" show-label></sys-progress>
    </div>
  `,
}

export const Indeterminate: Story = {
  render: () => html`
    <div style="max-width: 400px;">
      <sys-progress></sys-progress>
    </div>
  `,
}

export const Circular: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; align-items: center;">
      <sys-progress variant="circular" size="sm" value="25" show-label></sys-progress>
      <sys-progress variant="circular" size="md" value="50" show-label></sys-progress>
      <sys-progress variant="circular" size="lg" value="75" show-label></sys-progress>
    </div>
  `,
}

export const CircularIndeterminate: Story = {
  render: () => html`
    <div style="display: flex; gap: 1.5rem; align-items: center;">
      <sys-progress variant="circular" size="sm"></sys-progress>
      <sys-progress variant="circular" size="md"></sys-progress>
      <sys-progress variant="circular" size="lg"></sys-progress>
    </div>
  `,
}

export const WithLabel: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
      <sys-progress value="33" show-label></sys-progress>
      <sys-progress value="66" show-label></sys-progress>
      <sys-progress value="100" show-label></sys-progress>
    </div>
  `,
}

export const CustomLabel: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 400px;">
      <sys-progress value="30" show-label label="Uploading..."></sys-progress>
      <sys-progress value="75" show-label label="3 of 4 steps"></sys-progress>
      <sys-progress value="100" show-label label="Complete!"></sys-progress>
    </div>
  `,
}

export const SideLabel: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <sys-progress value="33" show-label label-position="side"></sys-progress>
      <sys-progress value="66" show-label label-position="side"></sys-progress>
      <sys-progress value="100" show-label label-position="side" label="Done"></sys-progress>
    </div>
  `,
}

export const CircularWithLabel: Story = {
  render: () => html`
    <div style="display: flex; gap: 2rem; align-items: center;">
      <sys-progress variant="circular" size="sm" value="25" show-label></sys-progress>
      <sys-progress variant="circular" size="md" value="50" show-label></sys-progress>
      <sys-progress variant="circular" size="lg" value="75" show-label></sys-progress>
      <sys-progress variant="circular" size="lg" value="100" show-label label="Done"></sys-progress>
    </div>
  `,
}
