import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysCheckbox as SysCheckboxElement } from '@systema/components/checkbox/index'

export const SysCheckbox = createComponent({
  tagName: 'sys-checkbox',
  elementClass: SysCheckboxElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ checked: boolean; indeterminate: boolean }>>,
  },
})
