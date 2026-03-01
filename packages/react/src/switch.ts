import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysSwitch as SysSwitchElement } from '@systema/components/switch/index'

export const SysSwitch = createComponent({
  tagName: 'sys-switch',
  elementClass: SysSwitchElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ checked: boolean }>>,
  },
})
