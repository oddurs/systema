import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components/src/layout/index.js'

const meta: Meta = {
  title: 'Components/Layout',
  parameters: {
    layout: 'padded',
  },
}

export default meta
type Story = StoryObj

export const Stack: Story = {
  render: () => html`
    <sys-stack gap="1rem">
      <div style="padding: 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Item 1</div>
      <div style="padding: 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Item 2</div>
      <div style="padding: 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Item 3</div>
    </sys-stack>

    <h4 style="margin-block-start: 2rem;">Stack with separator</h4>
    <sys-stack gap="1rem" separator>
      <div style="padding: 1rem;">Section 1</div>
      <div style="padding: 1rem;">Section 2</div>
      <div style="padding: 1rem;">Section 3</div>
    </sys-stack>

    <h4 style="margin-block-start: 2rem;">Stack with center align</h4>
    <sys-stack gap="0.5rem" align="center">
      <div style="padding: 0.5rem 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Short</div>
      <div style="padding: 0.5rem 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Medium length item</div>
      <div style="padding: 0.5rem 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Longer item with more content</div>
    </sys-stack>
  `,
}

export const Cluster: Story = {
  render: () => html`
    <sys-cluster gap="0.5rem">
      <span style="padding: 0.25rem 0.75rem; background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 1rem;">Tag 1</span>
      <span style="padding: 0.25rem 0.75rem; background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 1rem;">Tag 2</span>
      <span style="padding: 0.25rem 0.75rem; background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 1rem;">Tag 3</span>
      <span style="padding: 0.25rem 0.75rem; background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 1rem;">Tag 4</span>
      <span style="padding: 0.25rem 0.75rem; background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 1rem;">Tag 5</span>
    </sys-cluster>

    <h4 style="margin-block-start: 2rem;">Cluster with space-between</h4>
    <sys-cluster gap="1rem" justify="space-between">
      <span style="padding: 0.5rem 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Left</span>
      <span style="padding: 0.5rem 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Center</span>
      <span style="padding: 0.5rem 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Right</span>
    </sys-cluster>
  `,
}

export const Grid: Story = {
  render: () => html`
    <sys-grid min="200px" gap="1rem">
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0); text-align: center;">1</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0); text-align: center;">2</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0); text-align: center;">3</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0); text-align: center;">4</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0); text-align: center;">5</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0); text-align: center;">6</div>
    </sys-grid>
  `,
}

export const Container: Story = {
  render: () => html`
    <div style="background: var(--sys-color-surface-overlay, #f5f5f5);">
      <sys-container max-width="md" padding="1.5rem">
        <div style="padding: 2rem; background: white; border: 1px solid #ccc;">
          <p>This content is inside a max-width "md" (768px) container with 1.5rem padding.</p>
        </div>
      </sys-container>
    </div>

    <h4 style="margin-block-start: 2rem;">Container sizes</h4>
    ${['sm', 'md', 'lg', 'xl'].map(
      (size) => html`
        <sys-container max-width=${size} style="margin-block-end: 0.5rem;">
          <div style="padding: 0.5rem; background: var(--sys-color-surface-overlay, #e0e0e0);">
            Container: ${size}
          </div>
        </sys-container>
      `,
    )}
  `,
}

export const Center: Story = {
  render: () => html`
    <sys-center max-width="40ch" gutters="1rem">
      <p>This text is centered with a max-width of 40 characters. It uses intrinsic centering with auto margins and text-align: center.</p>
    </sys-center>
  `,
}

export const Sidebar: Story = {
  render: () => html`
    <sys-sidebar side-width="200px" content-min="60%" gap="1rem">
      <nav style="padding: 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">
        <strong>Sidebar</strong>
        <ul style="padding-inline-start: 1rem;">
          <li>Nav item 1</li>
          <li>Nav item 2</li>
          <li>Nav item 3</li>
        </ul>
      </nav>
      <main style="padding: 1rem; background: var(--sys-color-surface-overlay, #f5f5f5);">
        <strong>Main Content</strong>
        <p>The sidebar has a fixed basis width. The main content fills remaining space with a minimum width of 60%.</p>
      </main>
    </sys-sidebar>

    <h4 style="margin-block-start: 2rem;">Sidebar on the end</h4>
    <sys-sidebar side="end" side-width="200px" content-min="60%" gap="1rem">
      <aside style="padding: 1rem; background: var(--sys-color-surface-overlay, #e0e0e0);">
        <strong>Aside</strong>
      </aside>
      <main style="padding: 1rem; background: var(--sys-color-surface-overlay, #f5f5f5);">
        <strong>Main Content</strong>
        <p>Sidebar appears on the end (right in LTR).</p>
      </main>
    </sys-sidebar>
  `,
}

export const Switcher: Story = {
  render: () => html`
    <sys-switcher threshold="30rem" gap="1rem">
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Panel A</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Panel B</div>
      <div style="padding: 2rem; background: var(--sys-color-surface-overlay, #e0e0e0);">Panel C</div>
    </sys-switcher>
    <p style="margin-block-start: 1rem; color: #666;">
      Resize the viewport. When the container is narrower than 30rem, items stack vertically.
    </p>
  `,
}

export const Cover: Story = {
  render: () => html`
    <sys-cover min-height="50vh" padding="2rem" style="background: var(--sys-color-surface-overlay, #f5f5f5);">
      <header style="padding: 1rem;">Header</header>
      <div data-cover-center style="text-align: center;">
        <h2>Centered Content</h2>
        <p>This content is vertically centered within the cover.</p>
      </div>
      <footer style="padding: 1rem;">Footer</footer>
    </sys-cover>
  `,
}

export const Frame: Story = {
  render: () => html`
    <sys-stack gap="1.5rem">
      <div>
        <h4>16:9</h4>
        <sys-frame ratio="16:9" style="max-inline-size: 400px; background: var(--sys-color-surface-overlay, #e0e0e0);">
          <div style="display: grid; place-items: center; height: 100%;">16:9 content</div>
        </sys-frame>
      </div>
      <div>
        <h4>4:3</h4>
        <sys-frame ratio="4:3" style="max-inline-size: 400px; background: var(--sys-color-surface-overlay, #e0e0e0);">
          <div style="display: grid; place-items: center; height: 100%;">4:3 content</div>
        </sys-frame>
      </div>
      <div>
        <h4>1:1</h4>
        <sys-frame ratio="1:1" style="max-inline-size: 200px; background: var(--sys-color-surface-overlay, #e0e0e0);">
          <div style="display: grid; place-items: center; height: 100%;">1:1 content</div>
        </sys-frame>
      </div>
    </sys-stack>
  `,
}

export const Composed: Story = {
  render: () => html`
    <sys-container max-width="lg">
      <sys-stack gap="2rem">
        <header>
          <sys-cluster justify="space-between" gap="1rem">
            <strong>Logo</strong>
            <sys-cluster gap="1rem">
              <a href="#">Home</a>
              <a href="#">About</a>
              <a href="#">Contact</a>
            </sys-cluster>
          </sys-cluster>
        </header>

        <sys-sidebar side-width="220px" content-min="60%" gap="1.5rem">
          <nav style="padding: 1rem; background: var(--sys-color-surface-overlay, #f0f0f0); border-radius: 0.5rem;">
            <sys-stack gap="0.5rem">
              <a href="#">Dashboard</a>
              <a href="#">Settings</a>
              <a href="#">Profile</a>
            </sys-stack>
          </nav>
          <main>
            <sys-stack gap="1.5rem">
              <sys-center max-width="60ch">
                <h1>Page Title</h1>
                <p>A composed layout using multiple layout primitives nested together.</p>
              </sys-center>

              <sys-grid min="250px" gap="1rem">
                <sys-frame ratio="4:3" style="background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 0.5rem;">
                  <div style="display: grid; place-items: center; height: 100%;">Card 1</div>
                </sys-frame>
                <sys-frame ratio="4:3" style="background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 0.5rem;">
                  <div style="display: grid; place-items: center; height: 100%;">Card 2</div>
                </sys-frame>
                <sys-frame ratio="4:3" style="background: var(--sys-color-surface-overlay, #e0e0e0); border-radius: 0.5rem;">
                  <div style="display: grid; place-items: center; height: 100%;">Card 3</div>
                </sys-frame>
              </sys-grid>

              <sys-switcher threshold="30rem" gap="1rem">
                <div style="padding: 1.5rem; background: var(--sys-color-surface-overlay, #f5f5f5); border-radius: 0.5rem;">
                  <h3>Feature A</h3>
                  <p>Switches to vertical below 30rem.</p>
                </div>
                <div style="padding: 1.5rem; background: var(--sys-color-surface-overlay, #f5f5f5); border-radius: 0.5rem;">
                  <h3>Feature B</h3>
                  <p>Responsive without media queries.</p>
                </div>
              </sys-switcher>
            </sys-stack>
          </main>
        </sys-sidebar>

        <footer style="padding: 1rem; text-align: center; border-block-start: 1px solid #ccc;">
          Footer content
        </footer>
      </sys-stack>
    </sys-container>
  `,
}
