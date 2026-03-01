import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Breadcrumb',
  component: 'sys-breadcrumb',
  argTypes: {
    separator: {
      control: 'text',
      description: 'Separator character between items',
    },
    'max-items': {
      control: 'number',
      description: 'Maximum visible items before collapsing',
    },
  },
  args: {
    separator: '/',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-breadcrumb separator=${args.separator}>
      <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/products">Products</sys-breadcrumb-item>
      <sys-breadcrumb-item>Current Page</sys-breadcrumb-item>
    </sys-breadcrumb>
  `,
}

export const WithLinks: Story = {
  render: () => html`
    <sys-breadcrumb>
      <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/docs">Documentation</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/docs/components">Components</sys-breadcrumb-item>
      <sys-breadcrumb-item>Breadcrumb</sys-breadcrumb-item>
    </sys-breadcrumb>
  `,
}

export const CustomSeparator: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <sys-breadcrumb separator=">">
        <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
        <sys-breadcrumb-item href="/settings">Settings</sys-breadcrumb-item>
        <sys-breadcrumb-item>Profile</sys-breadcrumb-item>
      </sys-breadcrumb>

      <sys-breadcrumb separator="|">
        <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
        <sys-breadcrumb-item href="/blog">Blog</sys-breadcrumb-item>
        <sys-breadcrumb-item>Post Title</sys-breadcrumb-item>
      </sys-breadcrumb>

      <sys-breadcrumb separator="~">
        <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
        <sys-breadcrumb-item href="/shop">Shop</sys-breadcrumb-item>
        <sys-breadcrumb-item>Cart</sys-breadcrumb-item>
      </sys-breadcrumb>
    </div>
  `,
}

export const Collapsed: Story = {
  render: () => html`
    <sys-breadcrumb max-items="2">
      <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/products">Products</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/products/electronics">Electronics</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/products/electronics/phones">Phones</sys-breadcrumb-item>
      <sys-breadcrumb-item>iPhone 15 Pro</sys-breadcrumb-item>
    </sys-breadcrumb>
  `,
}

export const ManyItems: Story = {
  render: () => html`
    <sys-breadcrumb>
      <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/region">North America</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/region/country">United States</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/region/country/state">California</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/region/country/state/city">San Francisco</sys-breadcrumb-item>
      <sys-breadcrumb-item href="/region/country/state/city/district">Mission District</sys-breadcrumb-item>
      <sys-breadcrumb-item>123 Main Street</sys-breadcrumb-item>
    </sys-breadcrumb>
  `,
}

export const MaxVisibleOverflow: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">max-items=2 (collapses middle items)</p>
        <sys-breadcrumb max-items="2">
          <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/products">Products</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/products/electronics">Electronics</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/products/electronics/phones">Phones</sys-breadcrumb-item>
          <sys-breadcrumb-item>iPhone 15 Pro</sys-breadcrumb-item>
        </sys-breadcrumb>
      </div>
      <div>
        <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">max-items=3 (shows first, last two, plus ellipsis)</p>
        <sys-breadcrumb max-items="3">
          <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/region">North America</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/region/us">United States</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/region/us/ca">California</sys-breadcrumb-item>
          <sys-breadcrumb-item href="/region/us/ca/sf">San Francisco</sys-breadcrumb-item>
          <sys-breadcrumb-item>Mission District</sys-breadcrumb-item>
        </sys-breadcrumb>
      </div>
    </div>
  `,
}

export const CurrentPage: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        The last item always renders as the current page (span, not a link) with aria-current="page",
        even if it has an href attribute.
      </p>

      <sys-breadcrumb>
        <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
        <sys-breadcrumb-item href="/dashboard">Dashboard</sys-breadcrumb-item>
        <sys-breadcrumb-item href="/dashboard/analytics">Analytics</sys-breadcrumb-item>
      </sys-breadcrumb>

      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Single item breadcrumb: the sole item is the current page.
      </p>

      <sys-breadcrumb>
        <sys-breadcrumb-item>Home</sys-breadcrumb-item>
      </sys-breadcrumb>
    </div>
  `,
}
