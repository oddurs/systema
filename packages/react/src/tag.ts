import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysTag as SysTagElement, SysTagGroup as SysTagGroupElement } from '@systema/components/tag/index'

export const SysTag = createComponent({
  tagName: 'sys-tag',
  elementClass: SysTagElement,
  react: React,
  events: {
    onSysDismiss: 'sys-dismiss' as EventName<CustomEvent>,
    onSysChange: 'sys-change' as EventName<CustomEvent<{ selected: boolean }>>,
  },
})

export const SysTagGroup = createComponent({
  tagName: 'sys-tag-group',
  elementClass: SysTagGroupElement,
  react: React,
  events: {},
})
