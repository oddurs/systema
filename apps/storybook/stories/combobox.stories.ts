import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Combobox',
  component: 'sys-combobox',
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Combobox size',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the combobox is disabled',
    },
    multiple: {
      control: 'boolean',
      description: 'Whether multiple options can be selected',
    },
    'allow-create': {
      control: 'boolean',
      description: 'Allow creating new options',
    },
    loading: {
      control: 'boolean',
      description: 'Show loading indicator',
    },
  },
  args: {
    size: 'md',
    placeholder: 'Search...',
    disabled: false,
    multiple: false,
    'allow-create': false,
    loading: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-combobox
      size=${args.size}
      placeholder=${args.placeholder}
      ?disabled=${args.disabled}
      ?multiple=${args.multiple}
      ?allow-create=${args['allow-create']}
      ?loading=${args.loading}
      style="max-width: 320px;"
    >
      <sys-option value="apple">Apple</sys-option>
      <sys-option value="banana">Banana</sys-option>
      <sys-option value="cherry">Cherry</sys-option>
    </sys-combobox>
  `,
}

export const WithOptions: Story = {
  render: () => html`
    <sys-combobox
      placeholder="Choose a framework..."
      style="max-width: 320px;"
      .options=${[
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
        { label: 'Angular', value: 'angular' },
        { label: 'Svelte', value: 'svelte' },
        { label: 'Lit', value: 'lit' },
        { label: 'Solid', value: 'solid' },
      ]}
    ></sys-combobox>
  `,
}

export const Filtering: Story = {
  render: () => html`
    <p>Type to filter the options below:</p>
    <sys-combobox placeholder="Search countries..." style="max-width: 320px;">
      <sys-option value="us">United States</sys-option>
      <sys-option value="uk">United Kingdom</sys-option>
      <sys-option value="ca">Canada</sys-option>
      <sys-option value="au">Australia</sys-option>
      <sys-option value="de">Germany</sys-option>
      <sys-option value="fr">France</sys-option>
      <sys-option value="jp">Japan</sys-option>
      <sys-option value="br">Brazil</sys-option>
    </sys-combobox>
  `,
}

export const MultiSelect: Story = {
  render: () => html`
    <sys-combobox
      multiple
      placeholder="Select technologies..."
      style="max-width: 320px;"
    >
      <sys-option value="html">HTML</sys-option>
      <sys-option value="css">CSS</sys-option>
      <sys-option value="js">JavaScript</sys-option>
      <sys-option value="ts">TypeScript</sys-option>
      <sys-option value="wasm">WebAssembly</sys-option>
    </sys-combobox>
  `,
}

export const AllowCreate: Story = {
  render: () => html`
    <p>Type a value that does not exist to see the "Create" option:</p>
    <sys-combobox
      allow-create
      placeholder="Add a tag..."
      style="max-width: 320px;"
    >
      <sys-option value="bug">Bug</sys-option>
      <sys-option value="feature">Feature</sys-option>
      <sys-option value="docs">Documentation</sys-option>
    </sys-combobox>
  `,
}

export const AsyncLoading: Story = {
  render: () => html`
    <p>Simulates async loading with a debounce delay. The loading spinner appears while results load.</p>
    <sys-combobox
      loading
      placeholder="Search users..."
      debounce="300"
      style="max-width: 320px;"
      @sys-search=${(e: CustomEvent) => {
        console.log('Search triggered:', e.detail.value)
      }}
    ></sys-combobox>
  `,
}

export const WithField: Story = {
  render: () => html`
    <sys-field description="Choose the primary language for this project.">
      <span slot="label">Language</span>
      <sys-combobox placeholder="Select a language">
        <sys-option value="en">English</sys-option>
        <sys-option value="es">Spanish</sys-option>
        <sys-option value="fr">French</sys-option>
        <sys-option value="de">German</sys-option>
        <sys-option value="ja">Japanese</sys-option>
      </sys-combobox>
    </sys-field>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-combobox disabled placeholder="Disabled combobox">
        <sys-option value="a">Option A</sys-option>
        <sys-option value="b">Option B</sys-option>
      </sys-combobox>
    </div>
  `,
}

export const HighlightMatching: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Type to see matching text highlighted in the dropdown options.
      </p>
      <sys-combobox placeholder="Type to search..." style="max-width: 320px;">
        <sys-option value="javascript">JavaScript</sys-option>
        <sys-option value="typescript">TypeScript</sys-option>
        <sys-option value="java">Java</sys-option>
        <sys-option value="python">Python</sys-option>
        <sys-option value="rust">Rust</sys-option>
        <sys-option value="golang">Go</sys-option>
      </sys-combobox>
    </div>
  `,
}

export const EmptyState: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem;">
      <p style="margin: 0; font-size: 0.875rem; color: gray;">
        Type a value that doesn't match any option to see the empty state.
      </p>
      <sys-combobox placeholder="Try typing 'xyz'..." style="max-width: 320px;">
        <sys-option value="apple">Apple</sys-option>
        <sys-option value="banana">Banana</sys-option>
        <sys-option value="cherry">Cherry</sys-option>
      </sys-combobox>
    </div>
  `,
}
