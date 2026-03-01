import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysToggleGroup as SysToggleGroupElement, SysToggleItem as SysToggleItemElement } from '@systema/components/toggle-group/index'

export const SysToggleGroup = createComponent({
  tagName: 'sys-toggle-group',
  elementClass: SysToggleGroupElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value?: string; values?: string[] }>>,
  },
})

export const SysToggleItem = createComponent({
  tagName: 'sys-toggle-item',
  elementClass: SysToggleItemElement,
  react: React,
  events: {},
})
