import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'
import '@systema/icons'

const meta: Meta = {
  title: 'Components/Menu',
  component: 'sys-menu',
  argTypes: {},
  args: {},
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-item value="cut">Cut</sys-menu-item>
      <sys-menu-item value="copy">Copy</sys-menu-item>
      <sys-menu-item value="paste">Paste</sys-menu-item>
      <sys-menu-item value="delete">Delete</sys-menu-item>
    </sys-menu>
  `,
}

export const WithGroups: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-group label="Text">
        <sys-menu-item value="cut">Cut</sys-menu-item>
        <sys-menu-item value="copy">Copy</sys-menu-item>
        <sys-menu-item value="paste">Paste</sys-menu-item>
      </sys-menu-group>
      <sys-menu-group label="View">
        <sys-menu-item value="zoom-in">Zoom In</sys-menu-item>
        <sys-menu-item value="zoom-out">Zoom Out</sys-menu-item>
        <sys-menu-item value="reset-zoom">Reset Zoom</sys-menu-item>
      </sys-menu-group>
    </sys-menu>
  `,
}

export const WithSeparators: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-item value="undo">Undo</sys-menu-item>
      <sys-menu-item value="redo">Redo</sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="cut">Cut</sys-menu-item>
      <sys-menu-item value="copy">Copy</sys-menu-item>
      <sys-menu-item value="paste">Paste</sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="select-all">Select All</sys-menu-item>
    </sys-menu>
  `,
}

export const CheckboxItems: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-group label="View Options">
        <sys-menu-item type="checkbox" value="minimap" checked>Show Minimap</sys-menu-item>
        <sys-menu-item type="checkbox" value="breadcrumbs">Show Breadcrumbs</sys-menu-item>
        <sys-menu-item type="checkbox" value="status-bar" checked>Show Status Bar</sys-menu-item>
        <sys-menu-item type="checkbox" value="line-numbers">Show Line Numbers</sys-menu-item>
      </sys-menu-group>
    </sys-menu>
  `,
}

export const RadioItems: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-group label="Sort By">
        <sys-menu-item type="radio" value="name" checked>Name</sys-menu-item>
        <sys-menu-item type="radio" value="date">Date Modified</sys-menu-item>
        <sys-menu-item type="radio" value="size">Size</sys-menu-item>
        <sys-menu-item type="radio" value="type">Type</sys-menu-item>
      </sys-menu-group>
    </sys-menu>
  `,
}

export const DisabledItems: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-item value="cut">Cut</sys-menu-item>
      <sys-menu-item value="copy">Copy</sys-menu-item>
      <sys-menu-item value="paste" disabled>Paste</sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="undo" disabled>Undo</sys-menu-item>
      <sys-menu-item value="redo" disabled>Redo</sys-menu-item>
    </sys-menu>
  `,
}

export const WithIcons: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-item value="cut">
        <sys-icon slot="icon" name="scissors"></sys-icon>
        Cut
      </sys-menu-item>
      <sys-menu-item value="copy">
        <sys-icon slot="icon" name="copy"></sys-icon>
        Copy
      </sys-menu-item>
      <sys-menu-item value="paste">
        <sys-icon slot="icon" name="clipboard"></sys-icon>
        Paste
      </sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="delete">
        <sys-icon slot="icon" name="trash"></sys-icon>
        Delete
      </sys-menu-item>
    </sys-menu>
  `,
}

export const Submenu: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-item value="new">New File</sys-menu-item>
      <sys-menu-item value="open">Open File</sys-menu-item>
      <sys-menu-item value="open-recent">
        Open Recent
        <sys-menu slot="submenu">
          <sys-menu-item value="file1">project-alpha.ts</sys-menu-item>
          <sys-menu-item value="file2">config.json</sys-menu-item>
          <sys-menu-item value="file3">README.md</sys-menu-item>
          <sys-menu-separator></sys-menu-separator>
          <sys-menu-item value="clear-recent">Clear Recent</sys-menu-item>
        </sys-menu>
      </sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="save">Save</sys-menu-item>
      <sys-menu-item value="save-as">Save As...</sys-menu-item>
    </sys-menu>
  `,
}

export const DangerVariant: Story = {
  render: () => html`
    <sys-menu>
      <sys-menu-item value="edit">
        <sys-icon slot="icon" name="edit"></sys-icon>
        Edit
      </sys-menu-item>
      <sys-menu-item value="duplicate">
        <sys-icon slot="icon" name="copy"></sys-icon>
        Duplicate
      </sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="archive">Archive</sys-menu-item>
      <sys-menu-item value="delete" variant="danger">
        <sys-icon slot="icon" name="trash"></sys-icon>
        Delete permanently
      </sys-menu-item>
    </sys-menu>
  `,
}

export const SubmenuDelay: Story = {
  render: () => html`
    <p style="margin: 0 0 1rem; font-size: 0.875rem; color: gray;">
      Hover over "Open Recent" to see the submenu appear with a brief delay, preventing accidental openings.
    </p>
    <sys-menu>
      <sys-menu-item value="new">New File</sys-menu-item>
      <sys-menu-item value="open">Open File</sys-menu-item>
      <sys-menu-item value="open-recent">
        Open Recent
        <sys-menu slot="submenu">
          <sys-menu-item value="file1">project-alpha.ts</sys-menu-item>
          <sys-menu-item value="file2">config.json</sys-menu-item>
          <sys-menu-item value="file3">README.md</sys-menu-item>
        </sys-menu>
      </sys-menu-item>
      <sys-menu-item value="export">
        Export As
        <sys-menu slot="submenu">
          <sys-menu-item value="pdf">PDF</sys-menu-item>
          <sys-menu-item value="csv">CSV</sys-menu-item>
          <sys-menu-item value="json">JSON</sys-menu-item>
        </sys-menu>
      </sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="close" variant="danger">Close Project</sys-menu-item>
    </sys-menu>
  `,
}

export const ContextMenu: Story = {
  render: () => html`
    <div
      style="
        padding: 3rem;
        border: 2px dashed var(--sys-color-border-default, #ccc);
        border-radius: 0.5rem;
        text-align: center;
        color: var(--sys-color-on-surface-subtle, #666);
        user-select: none;
      "
    >
      Right-click anywhere in this area
    </div>
    <sys-menu style="margin-top: 1rem;">
      <sys-menu-item value="inspect">Inspect Element</sys-menu-item>
      <sys-menu-item value="view-source">View Page Source</sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="reload">Reload</sys-menu-item>
      <sys-menu-item value="bookmark">Add Bookmark</sys-menu-item>
      <sys-menu-separator></sys-menu-separator>
      <sys-menu-item value="settings">
        <sys-icon slot="icon" name="settings"></sys-icon>
        Settings
      </sys-menu-item>
    </sys-menu>
  `,
}
