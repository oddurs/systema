import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysInput as SysInputElement } from '@systema/components/input/index'

export const SysInput = createComponent({
  tagName: 'sys-input',
  elementClass: SysInputElement,
  react: React,
  events: {
    onSysInput: 'sys-input' as EventName<CustomEvent<{ value: string }>>,
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value: string }>>,
  },
})
