import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Slider',
  component: 'sys-slider',
  argTypes: {
    value: {
      control: 'number',
      description: 'Current value',
    },
    min: {
      control: 'number',
      description: 'Minimum value',
    },
    max: {
      control: 'number',
      description: 'Maximum value',
    },
    step: {
      control: 'number',
      description: 'Step increment',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the slider is disabled',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Slider size',
    },
    showValue: {
      control: 'boolean',
      description: 'Show the current value display',
    },
  },
  args: {
    value: 50,
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    size: 'md',
    showValue: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-slider
      value=${args.value}
      min=${args.min}
      max=${args.max}
      step=${args.step}
      ?disabled=${args.disabled}
      size=${args.size}
      ?show-value=${args.showValue}
      style="max-width: 400px;"
    ></sys-slider>
  `,
}

export const MinMax: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">0 to 100 (default)</div>
        <sys-slider min=${0} max=${100} value=${50} show-value></sys-slider>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">-50 to 50</div>
        <sys-slider min=${-50} max=${50} value=${0} show-value></sys-slider>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">0 to 1000</div>
        <sys-slider min=${0} max=${1000} value=${250} show-value></sys-slider>
      </div>
    </div>
  `,
}

export const Step: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Step: 1</div>
        <sys-slider step=${1} value=${50} show-value></sys-slider>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Step: 10</div>
        <sys-slider step=${10} value=${50} show-value></sys-slider>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Step: 25</div>
        <sys-slider step=${25} value=${50} show-value></sys-slider>
      </div>
    </div>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <sys-slider disabled value=${30} show-value style="max-width: 400px;"></sys-slider>
  `,
}

export const WithLabels: Story = {
  render: () => html`
    <div style="max-width: 400px;">
      <div style="font-weight: 600; margin-bottom: 0.5rem;">Volume</div>
      <sys-slider value=${75} show-value></sys-slider>
      <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #666; margin-top: 0.25rem;">
        <span>0</span>
        <span>100</span>
      </div>
    </div>
  `,
}

export const CustomFormat: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Temperature</div>
        <sys-slider
          min=${0}
          max=${100}
          value=${22}
          show-value
          .formatValue=${(v: number) => `${v}\u00b0C`}
        ></sys-slider>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Price</div>
        <sys-slider
          min=${0}
          max=${500}
          step=${5}
          value=${100}
          show-value
          .formatValue=${(v: number) => `$${v}`}
        ></sys-slider>
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 0.5rem;">Percentage</div>
        <sys-slider
          min=${0}
          max=${100}
          value=${65}
          show-value
          .formatValue=${(v: number) => `${v}%`}
        ></sys-slider>
      </div>
    </div>
  `,
}
