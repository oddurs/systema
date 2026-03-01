import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysPopover as SysPopoverElement } from '@systema/components/popover/index'

export const SysPopover = createComponent({
  tagName: 'sys-popover',
  elementClass: SysPopoverElement,
  react: React,
  events: {
    onSysOpen: 'sys-open' as EventName<CustomEvent<{ placement: string }>>,
    onSysClose: 'sys-close' as EventName<CustomEvent<{ placement: string }>>,
  },
})
