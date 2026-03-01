import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysTextarea as SysTextareaElement } from '@systema/components/textarea/index'

export const SysTextarea = createComponent({
  tagName: 'sys-textarea',
  elementClass: SysTextareaElement,
  react: React,
  events: {
    onSysInput: 'sys-input' as EventName<CustomEvent<{ value: string }>>,
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value: string }>>,
  },
})
