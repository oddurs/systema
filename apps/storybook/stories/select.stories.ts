import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Select',
  component: 'sys-select',
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Select size',
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text when no option is selected',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the select is disabled',
    },
    required: {
      control: 'boolean',
      description: 'Whether the select is required',
    },
    searchable: {
      control: 'boolean',
      description: 'Whether the options are searchable',
    },
    multiple: {
      control: 'boolean',
      description: 'Whether multiple options can be selected',
    },
  },
  args: {
    size: 'md',
    placeholder: 'Select an option',
    disabled: false,
    required: false,
    searchable: false,
    multiple: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-select
      size=${args.size}
      placeholder=${args.placeholder}
      ?disabled=${args.disabled}
      ?required=${args.required}
      ?searchable=${args.searchable}
      ?multiple=${args.multiple}
      style="max-width: 320px;"
    >
      <sys-option value="apple">Apple</sys-option>
      <sys-option value="banana">Banana</sys-option>
      <sys-option value="cherry">Cherry</sys-option>
    </sys-select>
  `,
}

export const WithOptions: Story = {
  render: () => html`
    <sys-select placeholder="Choose a framework" style="max-width: 320px;">
      <sys-option value="react">React</sys-option>
      <sys-option value="vue">Vue</sys-option>
      <sys-option value="angular">Angular</sys-option>
      <sys-option value="svelte">Svelte</sys-option>
      <sys-option value="lit">Lit</sys-option>
      <sys-option value="solid">Solid</sys-option>
    </sys-select>
  `,
}

export const Sizes: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-select size="sm" placeholder="Small">
        <sys-option value="a">Option A</sys-option>
        <sys-option value="b">Option B</sys-option>
      </sys-select>
      <sys-select size="md" placeholder="Medium">
        <sys-option value="a">Option A</sys-option>
        <sys-option value="b">Option B</sys-option>
      </sys-select>
      <sys-select size="lg" placeholder="Large">
        <sys-option value="a">Option A</sys-option>
        <sys-option value="b">Option B</sys-option>
      </sys-select>
    </div>
  `,
}

export const Disabled: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 320px;">
      <sys-select disabled placeholder="Disabled select">
        <sys-option value="a">Option A</sys-option>
        <sys-option value="b">Option B</sys-option>
      </sys-select>
      <sys-select placeholder="With disabled option">
        <sys-option value="a">Available</sys-option>
        <sys-option value="b" disabled>Disabled option</sys-option>
        <sys-option value="c">Also available</sys-option>
      </sys-select>
    </div>
  `,
}

export const Placeholder: Story = {
  render: () => html`
    <sys-select placeholder="Pick your favorite color" style="max-width: 320px;">
      <sys-option value="red">Red</sys-option>
      <sys-option value="green">Green</sys-option>
      <sys-option value="blue">Blue</sys-option>
    </sys-select>
  `,
}

export const Searchable: Story = {
  render: () => html`
    <sys-select searchable placeholder="Search countries..." style="max-width: 320px;">
      <sys-option value="us">United States</sys-option>
      <sys-option value="uk">United Kingdom</sys-option>
      <sys-option value="ca">Canada</sys-option>
      <sys-option value="au">Australia</sys-option>
      <sys-option value="de">Germany</sys-option>
      <sys-option value="fr">France</sys-option>
      <sys-option value="jp">Japan</sys-option>
      <sys-option value="br">Brazil</sys-option>
    </sys-select>
  `,
}

export const MultiSelect: Story = {
  render: () => html`
    <sys-select multiple placeholder="Select technologies..." style="max-width: 320px;">
      <sys-option value="html">HTML</sys-option>
      <sys-option value="css">CSS</sys-option>
      <sys-option value="js">JavaScript</sys-option>
      <sys-option value="ts">TypeScript</sys-option>
      <sys-option value="wasm">WebAssembly</sys-option>
    </sys-select>
  `,
}

export const WithField: Story = {
  render: () => html`
    <sys-field description="Choose the role for this user.">
      <span slot="label">Role</span>
      <sys-select placeholder="Select a role">
        <sys-option value="admin">Admin</sys-option>
        <sys-option value="editor">Editor</sys-option>
        <sys-option value="viewer">Viewer</sys-option>
      </sys-select>
    </sys-field>
  `,
}

export const OptionGroups: Story = {
  render: () => html`
    <sys-select placeholder="Select a technology..." style="max-width: 320px;">
      <sys-option-group label="Frontend">
        <sys-option value="react">React</sys-option>
        <sys-option value="vue">Vue</sys-option>
        <sys-option value="angular">Angular</sys-option>
        <sys-option value="svelte">Svelte</sys-option>
      </sys-option-group>
      <sys-option-group label="Backend">
        <sys-option value="node">Node.js</sys-option>
        <sys-option value="deno">Deno</sys-option>
        <sys-option value="bun">Bun</sys-option>
      </sys-option-group>
      <sys-option-group label="Database">
        <sys-option value="postgres">PostgreSQL</sys-option>
        <sys-option value="sqlite">SQLite</sys-option>
      </sys-option-group>
    </sys-select>
  `,
}

export const MultiSelectClearAll: Story = {
  render: () => html`
    <sys-select multiple placeholder="Select skills..." style="max-width: 320px;">
      <sys-option value="html">HTML</sys-option>
      <sys-option value="css">CSS</sys-option>
      <sys-option value="js">JavaScript</sys-option>
      <sys-option value="ts">TypeScript</sys-option>
      <sys-option value="react">React</sys-option>
      <sys-option value="node">Node.js</sys-option>
    </sys-select>
  `,
}

export const SearchableIndicator: Story = {
  render: () => html`
    <sys-select searchable placeholder="Type to search..." style="max-width: 320px;">
      <sys-option value="apple">Apple</sys-option>
      <sys-option value="banana">Banana</sys-option>
      <sys-option value="cherry">Cherry</sys-option>
      <sys-option value="date">Date</sys-option>
      <sys-option value="elderberry">Elderberry</sys-option>
      <sys-option value="fig">Fig</sys-option>
      <sys-option value="grape">Grape</sys-option>
      <sys-option value="honeydew">Honeydew</sys-option>
    </sys-select>
  `,
}
