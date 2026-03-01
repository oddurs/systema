import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Accordion',
  component: 'sys-accordion',
  argTypes: {
    multiple: {
      control: 'boolean',
      description: 'Allow multiple items to be expanded simultaneously',
    },
    density: {
      control: 'select',
      options: ['default', 'compact', 'spacious'],
      description: 'Density variant controlling spacing',
    },
  },
  args: {
    multiple: false,
    density: 'default',
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-accordion ?multiple=${args.multiple}>
      <sys-accordion-item>
        <span slot="header">What is a design system?</span>
        <p>A design system is a collection of reusable components, guided by clear standards, that can be assembled to build any number of applications.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Why use Web Components?</span>
        <p>Web Components provide framework-agnostic, standards-based building blocks that work everywhere HTML works, ensuring long-term compatibility and interoperability.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">How do design tokens work?</span>
        <p>Design tokens are platform-agnostic style values (colors, spacing, typography) stored in a standardized format and transformed into CSS custom properties, JavaScript constants, or other outputs.</p>
      </sys-accordion-item>
    </sys-accordion>
  `,
}

export const MultipleExpand: Story = {
  render: () => html`
    <sys-accordion multiple>
      <sys-accordion-item open>
        <span slot="header">First Section</span>
        <p>This accordion allows multiple items to be open at the same time. Try opening another section without closing this one.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Second Section</span>
        <p>Both this section and the first can be open simultaneously when the multiple attribute is set.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Third Section</span>
        <p>All three sections can be expanded at once in multiple mode.</p>
      </sys-accordion-item>
    </sys-accordion>
  `,
}

export const DefaultOpen: Story = {
  render: () => html`
    <sys-accordion>
      <sys-accordion-item>
        <span slot="header">Collapsed by default</span>
        <p>This item starts collapsed.</p>
      </sys-accordion-item>
      <sys-accordion-item open>
        <span slot="header">Open by default</span>
        <p>This item starts open because it has the open attribute set.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Also collapsed</span>
        <p>This item also starts collapsed.</p>
      </sys-accordion-item>
    </sys-accordion>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <sys-accordion>
      <sys-accordion-item>
        <span slot="header">Enabled item</span>
        <p>This item can be toggled normally.</p>
      </sys-accordion-item>
      <sys-accordion-item disabled>
        <span slot="header">Disabled item</span>
        <p>This content is not accessible because the item is disabled.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Another enabled item</span>
        <p>This item can also be toggled. Disabled items are skipped during keyboard navigation.</p>
      </sys-accordion-item>
    </sys-accordion>
  `,
}

export const CustomHeadingLevel: Story = {
  render: () => html`
    <sys-accordion>
      <sys-accordion-item heading-level="2">
        <span slot="header">Heading Level 2</span>
        <p>This item uses an h2 element for its heading, which is useful for maintaining proper document outline hierarchy.</p>
      </sys-accordion-item>
      <sys-accordion-item heading-level="2">
        <span slot="header">Also Heading Level 2</span>
        <p>The heading level can be customized per item to match the page structure. The default is h3.</p>
      </sys-accordion-item>
    </sys-accordion>
  `,
}

export const RichContent: Story = {
  render: () => html`
    <sys-accordion>
      <sys-accordion-item>
        <span slot="header">Getting Started</span>
        <div>
          <p>Follow these steps to set up your project:</p>
          <ol>
            <li>Install dependencies with <code>pnpm install</code></li>
            <li>Build all packages with <code>pnpm build</code></li>
            <li>Start the dev server with <code>pnpm dev</code></li>
          </ol>
          <p style="margin-top: 0.5rem;">
            <sys-button variant="primary" size="sm">View Documentation</sys-button>
          </p>
        </div>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Configuration</span>
        <div>
          <p>Configure your environment by editing the following files:</p>
          <table style="width: 100%; border-collapse: collapse; margin-top: 0.5rem;">
            <tr style="border-bottom: 1px solid var(--sys-color-border-default, #ddd);">
              <td style="padding: 0.5rem; font-weight: 600;">tokens.json</td>
              <td style="padding: 0.5rem;">Design token definitions</td>
            </tr>
            <tr style="border-bottom: 1px solid var(--sys-color-border-default, #ddd);">
              <td style="padding: 0.5rem; font-weight: 600;">theme.css</td>
              <td style="padding: 0.5rem;">Theme overrides</td>
            </tr>
            <tr>
              <td style="padding: 0.5rem; font-weight: 600;">components.ts</td>
              <td style="padding: 0.5rem;">Component registration</td>
            </tr>
          </table>
        </div>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Troubleshooting</span>
        <div>
          <p><strong>Build fails?</strong> Make sure all dependencies are installed and you are using Node 20+.</p>
          <p><strong>Tests not running?</strong> Ensure Playwright browsers are installed with <code>npx playwright install</code>.</p>
          <p><strong>Styles missing?</strong> Verify that <code>@systema/css</code> is imported in your entry point.</p>
        </div>
      </sys-accordion-item>
    </sys-accordion>
  `,
}

export const DensityVariants: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 2rem;">
      <div>
        <h4 style="margin: 0 0 0.5rem;">Compact</h4>
        <sys-accordion density="compact">
          <sys-accordion-item>
            <span slot="header">Compact item one</span>
            <p>Reduced padding for dense layouts like sidebars or settings panels.</p>
          </sys-accordion-item>
          <sys-accordion-item>
            <span slot="header">Compact item two</span>
            <p>Uses less vertical space while maintaining readability.</p>
          </sys-accordion-item>
          <sys-accordion-item>
            <span slot="header">Compact item three</span>
            <p>Ideal for information-dense interfaces.</p>
          </sys-accordion-item>
        </sys-accordion>
      </div>
      <div>
        <h4 style="margin: 0 0 0.5rem;">Default</h4>
        <sys-accordion>
          <sys-accordion-item>
            <span slot="header">Default item one</span>
            <p>Standard padding for general use cases.</p>
          </sys-accordion-item>
          <sys-accordion-item>
            <span slot="header">Default item two</span>
            <p>Balanced spacing for most interfaces.</p>
          </sys-accordion-item>
        </sys-accordion>
      </div>
      <div>
        <h4 style="margin: 0 0 0.5rem;">Spacious</h4>
        <sys-accordion density="spacious">
          <sys-accordion-item>
            <span slot="header">Spacious item one</span>
            <p>Extra padding for a more relaxed, editorial feel.</p>
          </sys-accordion-item>
          <sys-accordion-item>
            <span slot="header">Spacious item two</span>
            <p>Great for marketing pages and documentation.</p>
          </sys-accordion-item>
        </sys-accordion>
      </div>
    </div>
  `,
}

export const FAQ: Story = {
  render: () => html`
    <sys-accordion>
      <sys-accordion-item>
        <span slot="header">Is Systema free to use?</span>
        <p>Yes, Systema is open-source and free to use in both personal and commercial projects under the MIT license.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Which frameworks are supported?</span>
        <p>Systema is built on Web Components and works with any framework or no framework at all. React wrappers are provided via @systema/react for a more idiomatic experience in React projects.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">What browsers are supported?</span>
        <p>Systema targets modern browsers: Chrome 120+, Firefox 128+, and Safari 17.4+. It uses modern CSS features like OKLCH color, container queries, and the Popover API.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">Can I customize the design tokens?</span>
        <p>Absolutely. Design tokens are defined in W3C DTCG format and can be overridden at any level: primitive, semantic, or component. Use the CLI tool to generate custom token builds.</p>
      </sys-accordion-item>
      <sys-accordion-item>
        <span slot="header">How do I contribute?</span>
        <p>Contributions are welcome. Check the development roadmap and contributing guide in the repository for details on how to get started with development, testing, and submitting pull requests.</p>
      </sys-accordion-item>
    </sys-accordion>
  `,
}
