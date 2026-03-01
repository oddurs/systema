import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysSelect as SysSelectElement, SysOption as SysOptionElement } from '@systema/components/select/index'

export const SysSelect = createComponent({
  tagName: 'sys-select',
  elementClass: SysSelectElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value: string }>>,
    onSysOpen: 'sys-open' as EventName<CustomEvent>,
    onSysClose: 'sys-close' as EventName<CustomEvent>,
  },
})

export const SysOption = createComponent({
  tagName: 'sys-option',
  elementClass: SysOptionElement,
  react: React,
  events: {},
})
