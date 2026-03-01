import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import '@systema/icons'
import { SysToastProvider } from '@systema/components'

const meta: Meta = {
  title: 'Showcase/Polish Showcase',
  parameters: {
    layout: 'padded',
  },
}

export default meta
type Story = StoryObj

export const AllMicroInteractions: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 3rem; max-width: 800px; margin: 0 auto;">

      <!-- Section: Button Interactions -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Button Interactions
        </h2>
        <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
          <sys-button variant="primary">Press Scale</sys-button>
          <sys-button variant="secondary" loading>Pending State</sys-button>
          <sys-button variant="ghost" aria-label="Icon Only">
            <sys-icon slot="icon-start" name="settings"></sys-icon>
          </sys-button>
          <sys-button variant="danger" aria-label="Delete">
            <sys-icon slot="icon-start" name="trash"></sys-icon>
          </sys-button>
        </div>
      </section>

      <!-- Section: Form Micro-interactions -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Form Micro-interactions
        </h2>
        <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 360px;">
          <sys-input show-count maxlength=${100} placeholder="Character count input"></sys-input>
          <sys-input type="search" placeholder="Search with clear button">
            <sys-icon slot="prefix" name="search"></sys-icon>
          </sys-input>
          <sys-textarea show-count maxlength=${200} placeholder="Textarea with count threshold..." rows=${2}></sys-textarea>
          <div style="display: flex; gap: 1rem; align-items: center;">
            <sys-checkbox>Check animation</sys-checkbox>
            <sys-switch>Spring toggle</sys-switch>
          </div>
          <sys-slider min=${0} max=${100} step=${25} value=${50} show-value show-ticks default-value=${50}></sys-slider>
        </div>
      </section>

      <!-- Section: Badge & Tag Polish -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Badge & Tag Polish
        </h2>
        <div style="display: flex; gap: 1.5rem; flex-wrap: wrap; align-items: center; margin-bottom: 1rem;">
          <sys-badge pulse variant="error" dot aria-label="Live"></sys-badge>
          <sys-badge pulse variant="success">Live</sys-badge>
          <sys-badge variant="error" .max=${99} pill>150</sys-badge>
          <div style="position: relative; display: inline-flex;">
            <sys-button variant="ghost" aria-label="Notifications">
              <sys-icon slot="icon-start" name="bell"></sys-icon>
            </sys-button>
            <sys-badge variant="error" position="top-right" pill>5</sys-badge>
          </div>
        </div>
        <sys-tag-group label="Removable Tags">
          <sys-tag removable variant="primary">Click to remove</sys-tag>
          <sys-tag removable variant="secondary">Animated dismiss</sys-tag>
          <sys-tag removable variant="info">Scale-down</sys-tag>
        </sys-tag-group>
      </section>

      <!-- Section: Card Variants -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Card Variants
        </h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
          <sys-card variant="outlined" selectable>
            <h3 slot="header">Selectable</h3>
            <p>Click to select</p>
          </sys-card>
          <sys-card variant="outlined" selectable selected>
            <h3 slot="header">Selected</h3>
            <p>Currently selected</p>
          </sys-card>
          <sys-card variant="quiet">
            <h3 slot="header">Quiet</h3>
            <p>Minimal visual weight</p>
          </sys-card>
        </div>
        <sys-card variant="elevated" horizontal style="max-width: 500px;">
          <img
            slot="media"
            src="https://picsum.photos/seed/showcase/200/200"
            alt="Demo"
            style="aspect-ratio: 1; object-fit: cover; max-width: 120px;"
          >
          <h3 slot="header">Horizontal Layout</h3>
          <p>Media sits beside content.</p>
        </sys-card>
      </section>

      <!-- Section: Progress & Skeleton -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Progress & Skeleton
        </h2>
        <div style="display: flex; gap: 2rem; align-items: center; margin-bottom: 1rem;">
          <sys-progress variant="circular" size="lg" value="75" show-label></sys-progress>
          <div style="flex: 1; display: flex; flex-direction: column; gap: 0.75rem;">
            <sys-progress value="66" show-label label-position="side"></sys-progress>
            <sys-progress></sys-progress>
          </div>
        </div>
        <div style="display: flex; gap: 1.5rem; align-items: start;">
          <div style="flex: 1;">
            <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Pulse</p>
            <sys-skeleton animation="pulse" shape="text" .lines=${3}></sys-skeleton>
          </div>
          <div style="flex: 1;">
            <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Sheen</p>
            <sys-skeleton animation="sheen" shape="text" .lines=${3}></sys-skeleton>
          </div>
        </div>
      </section>

      <!-- Section: Navigation Polish -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Navigation Polish
        </h2>
        <div style="margin-bottom: 1rem;">
          <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Breadcrumb with max-items overflow</p>
          <sys-breadcrumb max-items="3">
            <sys-breadcrumb-item href="/">Home</sys-breadcrumb-item>
            <sys-breadcrumb-item href="/products">Products</sys-breadcrumb-item>
            <sys-breadcrumb-item href="/products/electronics">Electronics</sys-breadcrumb-item>
            <sys-breadcrumb-item href="/products/electronics/phones">Phones</sys-breadcrumb-item>
            <sys-breadcrumb-item>Galaxy S24</sys-breadcrumb-item>
          </sys-breadcrumb>
        </div>
        <div style="margin-bottom: 1rem;">
          <p style="margin: 0 0 0.5rem; font-size: 0.8rem; color: gray;">Compact pagination</p>
          <sys-pagination total-pages="50" current-page="25" compact></sys-pagination>
        </div>
      </section>

      <!-- Section: Toggle Group & Separator -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Toggle Group & Separator
        </h2>
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <sys-toggle-group value="grid" justified style="max-width: 400px;">
            <sys-toggle-item value="list">List</sys-toggle-item>
            <sys-toggle-item value="grid">Grid</sys-toggle-item>
            <sys-toggle-item value="columns">Columns</sys-toggle-item>
          </sys-toggle-group>
          <sys-separator label="OR"></sys-separator>
          <sys-toggle-group compact value="bold,italic" multiple>
            <sys-toggle-item value="bold">B</sys-toggle-item>
            <sys-toggle-item value="italic">I</sys-toggle-item>
            <sys-toggle-item value="underline">U</sys-toggle-item>
          </sys-toggle-group>
        </div>
      </section>

      <!-- Section: Overlay Polish -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Overlay & Feedback
        </h2>
        <div style="display: flex; gap: 1rem; flex-wrap: wrap; align-items: center;">
          <sys-tooltip content="Interactive tooltip" interactive placement="top">
            <sys-button variant="secondary" size="sm">Interactive Tooltip</sys-button>
          </sys-tooltip>
          <sys-button
            variant="secondary"
            size="sm"
            @click=${(e: Event) => {
              const dialog = (e.currentTarget as HTMLElement).nextElementSibling as any
              dialog.showModal()
            }}
          >
            Deny-Close Dialog
          </sys-button>
          <sys-dialog deny-close size="md" label="Deny close demo">
            <h3 slot="header">Cannot Close</h3>
            <p>Try pressing Escape or clicking the backdrop to see the deny animation.</p>
            <div slot="footer" style="display: flex; justify-content: flex-end;">
              <sys-button
                variant="primary"
                @click=${(e: Event) => {
                  const dialog = (e.currentTarget as HTMLElement).closest('sys-dialog') as any
                  dialog.close()
                }}
              >
                OK
              </sys-button>
            </div>
          </sys-dialog>
          <sys-button
            variant="secondary"
            size="sm"
            @click=${() => {
              SysToastProvider.show({ message: 'Saved with progress bar!', variant: 'success', duration: 5000 })
            }}
          >
            Toast with Progress
          </sys-button>
        </div>
      </section>

      <!-- Section: Alert Polish -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Alert Polish
        </h2>
        <sys-alert variant="info" dismissible auto-dismiss=${10000}>
          <span slot="title">Auto-dismissing alert</span>
          This alert has a countdown bar and will auto-dismiss in 10 seconds.
        </sys-alert>
      </section>

      <!-- Section: Avatar Group -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Avatar Group
        </h2>
        <div style="display: flex; gap: 2rem; align-items: center;">
          <sys-avatar-group max="4">
            <sys-avatar name="Alice Brown" size="md"></sys-avatar>
            <sys-avatar name="Bob Clark" size="md"></sys-avatar>
            <sys-avatar name="Carol Davis" size="md"></sys-avatar>
            <sys-avatar name="Dan Evans" size="md"></sys-avatar>
            <sys-avatar name="Eve Foster" size="md"></sys-avatar>
            <sys-avatar name="Frank Green" size="md"></sys-avatar>
          </sys-avatar-group>
          <sys-avatar name="Large Avatar" size="2xl" status="online"></sys-avatar>
        </div>
      </section>

      <!-- Section: Accordion Density -->
      <section>
        <h2 style="margin: 0 0 1rem; font-size: 1.25rem; border-bottom: 1px solid var(--sys-color-border-default, #e0e0e0); padding-bottom: 0.5rem;">
          Accordion Density
        </h2>
        <sys-accordion density="compact">
          <sys-accordion-item>
            <span slot="header">Compact density item</span>
            <p>Reduced spacing for dense layouts.</p>
          </sys-accordion-item>
          <sys-accordion-item open>
            <span slot="header">Open by default</span>
            <p>Height animation plays on toggle.</p>
          </sys-accordion-item>
        </sys-accordion>
      </section>

    </div>
  `,
}
