import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysTooltip as SysTooltipElement } from '@systema/components/tooltip/index'

export const SysTooltip = createComponent({
  tagName: 'sys-tooltip',
  elementClass: SysTooltipElement,
  react: React,
  events: {
    onSysOpen: 'sys-open' as EventName<CustomEvent<{ placement: string }>>,
    onSysClose: 'sys-close' as EventName<CustomEvent<{ placement: string }>>,
  },
})
