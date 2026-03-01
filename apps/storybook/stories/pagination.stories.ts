import type { Meta, StoryObj } from '@storybook/web-components'
import { html } from 'lit'
import '@systema/components'

const meta: Meta = {
  title: 'Components/Pagination',
  component: 'sys-pagination',
  argTypes: {
    totalPages: {
      control: 'number',
      description: 'Total number of pages',
    },
    currentPage: {
      control: 'number',
      description: 'Currently active page',
    },
    siblings: {
      control: 'number',
      description: 'Visible pages on each side of current',
    },
    showFirstLast: {
      control: 'boolean',
      description: 'Show first/last page buttons',
    },
    compact: {
      control: 'boolean',
      description: 'Compact mode (prev/next only)',
    },
  },
  args: {
    totalPages: 10,
    currentPage: 5,
    siblings: 1,
    showFirstLast: false,
    compact: false,
  },
}

export default meta
type Story = StoryObj

export const Default: Story = {
  render: (args) => html`
    <sys-pagination
      total-pages=${args.totalPages}
      current-page=${args.currentPage}
      siblings=${args.siblings}
      ?show-first-last=${args.showFirstLast}
      ?compact=${args.compact}
    ></sys-pagination>
  `,
}

export const FewPages: Story = {
  render: () => html`
    <sys-pagination total-pages="3" current-page="2"></sys-pagination>
  `,
}

export const ManyPages: Story = {
  render: () => html`
    <sys-pagination total-pages="50" current-page="25"></sys-pagination>
  `,
}

export const WithFirstLast: Story = {
  render: () => html`
    <sys-pagination
      total-pages="20"
      current-page="10"
      show-first-last
    ></sys-pagination>
  `,
}

export const Compact: Story = {
  render: () => html`
    <sys-pagination
      total-pages="20"
      current-page="10"
      compact
    ></sys-pagination>
  `,
}

export const CustomSiblings: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">siblings=0</p>
        <sys-pagination total-pages="20" current-page="10" siblings="0"></sys-pagination>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">siblings=1 (default)</p>
        <sys-pagination total-pages="20" current-page="10" siblings="1"></sys-pagination>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">siblings=2</p>
        <sys-pagination total-pages="20" current-page="10" siblings="2"></sys-pagination>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">siblings=3</p>
        <sys-pagination total-pages="20" current-page="10" siblings="3"></sys-pagination>
      </div>
    </div>
  `,
}

export const BoundaryPages: Story = {
  render: () => html`
    <div style="display: flex; flex-direction: column; gap: 1.5rem;">
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">First page</p>
        <sys-pagination total-pages="10" current-page="1"></sys-pagination>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Second page</p>
        <sys-pagination total-pages="10" current-page="2"></sys-pagination>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Second to last</p>
        <sys-pagination total-pages="10" current-page="9"></sys-pagination>
      </div>
      <div>
        <p style="margin: 0 0 0.25rem; font-size: 0.8rem; color: gray;">Last page</p>
        <sys-pagination total-pages="10" current-page="10"></sys-pagination>
      </div>
    </div>
  `,
}
