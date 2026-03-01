import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysButton as SysButtonElement } from '@systema/components/button/index'

export const SysButton = createComponent({
  tagName: 'sys-button',
  elementClass: SysButtonElement,
  react: React,
  events: {
    onSysToggle: 'sys-toggle' as EventName<CustomEvent<{ pressed: boolean }>>,
    onSysPress: 'sys-press' as EventName<CustomEvent<{ value: string }>>,
  },
})
