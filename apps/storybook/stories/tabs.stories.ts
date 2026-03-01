import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import '@systema/icons'

const meta: Meta = {
  title: 'Components/Tabs',
  component: 'sys-tabs',
  argTypes: {
    activation: {
      control: 'select',
      options: ['auto', 'manual'],
      description: 'Tab activation mode',
    },
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Tab orientation',
    },
    'selected-index': {
      control: 'number',
      description: 'Index of the selected tab',
    },
  },
  args: {
    activation: 'auto',
    orientation: 'horizontal',
    'selected-index': 0,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-tabs
      activation=${args.activation}
      orientation=${args.orientation}
      selected-index=${args['selected-index']}
    >
      <sys-tab slot="tab">Account</sys-tab>
      <sys-tab slot="tab">Preferences</sys-tab>
      <sys-tab slot="tab">Notifications</sys-tab>

      <sys-tab-panel>
        <p>Manage your account settings, update your profile information, and configure security options.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Customize your experience with theme, language, and display preferences.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Control which notifications you receive and how they are delivered.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const AutoActivation: Story = {
  render: () => html`
    <sys-tabs activation="auto">
      <sys-tab slot="tab">Overview</sys-tab>
      <sys-tab slot="tab">Analytics</sys-tab>
      <sys-tab slot="tab">Reports</sys-tab>

      <sys-tab-panel>
        <p>Auto activation: tabs switch immediately when focused via keyboard arrows.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>View detailed analytics data for your projects and resources.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Generate and download reports for auditing and compliance.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const ManualActivation: Story = {
  render: () => html`
    <sys-tabs activation="manual">
      <sys-tab slot="tab">Overview</sys-tab>
      <sys-tab slot="tab">Analytics</sys-tab>
      <sys-tab slot="tab">Reports</sys-tab>

      <sys-tab-panel>
        <p>Manual activation: use arrow keys to move focus, then press Enter or Space to activate.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>View detailed analytics data for your projects and resources.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Generate and download reports for auditing and compliance.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const Vertical: Story = {
  render: () => html`
    <sys-tabs orientation="vertical">
      <sys-tab slot="tab">General</sys-tab>
      <sys-tab slot="tab">Security</sys-tab>
      <sys-tab slot="tab">Integrations</sys-tab>
      <sys-tab slot="tab">Billing</sys-tab>

      <sys-tab-panel>
        <p>General settings for your workspace including name, description, and visibility.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Configure two-factor authentication, SSO providers, and session management.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Connect third-party services and manage API keys for external integrations.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>View your current plan, manage payment methods, and download invoices.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const DisabledTab: Story = {
  render: () => html`
    <sys-tabs>
      <sys-tab slot="tab">Active</sys-tab>
      <sys-tab slot="tab" disabled>Disabled</sys-tab>
      <sys-tab slot="tab">Also Active</sys-tab>

      <sys-tab-panel>
        <p>This tab is active and can be selected normally.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>This panel belongs to the disabled tab.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>This tab is also active. The disabled tab is skipped during keyboard navigation.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const CloseableTabs: Story = {
  render: () => html`
    <sys-tabs>
      <sys-tab slot="tab" closable>index.ts</sys-tab>
      <sys-tab slot="tab" closable>styles.css</sys-tab>
      <sys-tab slot="tab" closable>README.md</sys-tab>
      <sys-tab slot="tab">package.json</sys-tab>

      <sys-tab-panel>
        <p>The main entry point for the application. This tab can be closed.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Stylesheet definitions. This tab can be closed.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Project documentation. This tab can be closed.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Package configuration. This tab cannot be closed.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const ManyTabs: Story = {
  render: () => html`
    <sys-tabs>
      <sys-tab slot="tab">Dashboard</sys-tab>
      <sys-tab slot="tab">Users</sys-tab>
      <sys-tab slot="tab">Products</sys-tab>
      <sys-tab slot="tab">Orders</sys-tab>
      <sys-tab slot="tab">Inventory</sys-tab>
      <sys-tab slot="tab">Analytics</sys-tab>
      <sys-tab slot="tab">Reports</sys-tab>
      <sys-tab slot="tab">Settings</sys-tab>
      <sys-tab slot="tab">Audit Log</sys-tab>
      <sys-tab slot="tab">Help</sys-tab>

      <sys-tab-panel><p>Dashboard overview with key metrics and recent activity.</p></sys-tab-panel>
      <sys-tab-panel><p>User management: create, edit, and manage user accounts.</p></sys-tab-panel>
      <sys-tab-panel><p>Product catalog with pricing and inventory details.</p></sys-tab-panel>
      <sys-tab-panel><p>Order processing, tracking, and fulfillment status.</p></sys-tab-panel>
      <sys-tab-panel><p>Warehouse inventory levels and stock management.</p></sys-tab-panel>
      <sys-tab-panel><p>Traffic analytics, conversion rates, and user behavior.</p></sys-tab-panel>
      <sys-tab-panel><p>Financial reports, sales summaries, and exports.</p></sys-tab-panel>
      <sys-tab-panel><p>Application settings and configuration options.</p></sys-tab-panel>
      <sys-tab-panel><p>System audit log with user actions and timestamps.</p></sys-tab-panel>
      <sys-tab-panel><p>Documentation, FAQs, and support resources.</p></sys-tab-panel>
    </sys-tabs>
  `,
}

export const WithIcons: Story = {
  render: () => html`
    <sys-tabs>
      <sys-tab slot="tab">
        <sys-icon name="user" style="margin-inline-end: 0.5rem;"></sys-icon>
        Profile
      </sys-tab>
      <sys-tab slot="tab">
        <sys-icon name="settings" style="margin-inline-end: 0.5rem;"></sys-icon>
        Settings
      </sys-tab>
      <sys-tab slot="tab">
        <sys-icon name="bell" style="margin-inline-end: 0.5rem;"></sys-icon>
        Notifications
      </sys-tab>

      <sys-tab-panel>
        <p>View and edit your profile information, avatar, and bio.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Application settings including theme, language, and accessibility options.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <p>Manage notification preferences for email, push, and in-app alerts.</p>
      </sys-tab-panel>
    </sys-tabs>
  `,
}

export const ScrollOverflow: Story = {
  render: () => html`
    <div style="max-width: 500px;">
      <p style="margin: 0 0 1rem; font-size: 0.875rem; color: gray;">
        This container is narrower than the total tab width. Scroll arrows appear to navigate.
      </p>
      <sys-tabs>
        <sys-tab slot="tab">Dashboard</sys-tab>
        <sys-tab slot="tab">Users</sys-tab>
        <sys-tab slot="tab">Products</sys-tab>
        <sys-tab slot="tab">Orders</sys-tab>
        <sys-tab slot="tab">Inventory</sys-tab>
        <sys-tab slot="tab">Analytics</sys-tab>
        <sys-tab slot="tab">Reports</sys-tab>
        <sys-tab slot="tab">Settings</sys-tab>
        <sys-tab slot="tab">Audit Log</sys-tab>
        <sys-tab slot="tab">Integrations</sys-tab>
        <sys-tab slot="tab">Billing</sys-tab>
        <sys-tab slot="tab">Support</sys-tab>

        <sys-tab-panel><p>Dashboard content</p></sys-tab-panel>
        <sys-tab-panel><p>Users content</p></sys-tab-panel>
        <sys-tab-panel><p>Products content</p></sys-tab-panel>
        <sys-tab-panel><p>Orders content</p></sys-tab-panel>
        <sys-tab-panel><p>Inventory content</p></sys-tab-panel>
        <sys-tab-panel><p>Analytics content</p></sys-tab-panel>
        <sys-tab-panel><p>Reports content</p></sys-tab-panel>
        <sys-tab-panel><p>Settings content</p></sys-tab-panel>
        <sys-tab-panel><p>Audit Log content</p></sys-tab-panel>
        <sys-tab-panel><p>Integrations content</p></sys-tab-panel>
        <sys-tab-panel><p>Billing content</p></sys-tab-panel>
        <sys-tab-panel><p>Support content</p></sys-tab-panel>
      </sys-tabs>
    </div>
  `,
}

export const WithContent: Story = {
  render: () => html`
    <sys-tabs>
      <sys-tab slot="tab">Description</sys-tab>
      <sys-tab slot="tab">Specifications</sys-tab>
      <sys-tab slot="tab">Reviews</sys-tab>

      <sys-tab-panel>
        <h3 style="margin-top: 0;">Product Description</h3>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.</p>
        <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident.</p>
      </sys-tab-panel>
      <sys-tab-panel>
        <h3 style="margin-top: 0;">Technical Specifications</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid var(--sys-color-border-default, #ddd);">
            <td style="padding: 0.5rem; font-weight: 600;">Dimensions</td>
            <td style="padding: 0.5rem;">120 x 80 x 40 mm</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--sys-color-border-default, #ddd);">
            <td style="padding: 0.5rem; font-weight: 600;">Weight</td>
            <td style="padding: 0.5rem;">250g</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--sys-color-border-default, #ddd);">
            <td style="padding: 0.5rem; font-weight: 600;">Material</td>
            <td style="padding: 0.5rem;">Anodized Aluminum</td>
          </tr>
          <tr>
            <td style="padding: 0.5rem; font-weight: 600;">Color</td>
            <td style="padding: 0.5rem;">Space Gray</td>
          </tr>
        </table>
      </sys-tab-panel>
      <sys-tab-panel>
        <h3 style="margin-top: 0;">Customer Reviews</h3>
        <div style="margin-bottom: 1rem;">
          <strong>Great product!</strong>
          <p style="margin: 0.25rem 0;">Exactly what I was looking for. Build quality is excellent and setup was straightforward.</p>
        </div>
        <div>
          <strong>Solid choice</strong>
          <p style="margin: 0.25rem 0;">Works well for my needs. Would recommend to others looking for a reliable option.</p>
        </div>
      </sys-tab-panel>
    </sys-tabs>
  `,
}
