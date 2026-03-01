import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysCombobox as SysComboboxElement } from '@systema/components/combobox/index'

export const SysCombobox = createComponent({
  tagName: 'sys-combobox',
  elementClass: SysComboboxElement,
  react: React,
  events: {
    onSysInput: 'sys-input' as EventName<CustomEvent<{ value: string }>>,
    onSysSearch: 'sys-search' as EventName<CustomEvent<{ value: string }>>,
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value: string }>>,
    onSysOpen: 'sys-open' as EventName<CustomEvent>,
    onSysClose: 'sys-close' as EventName<CustomEvent>,
  },
})
