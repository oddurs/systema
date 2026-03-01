import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysAlert as SysAlertElement } from '@systema/components/alert/index'

export const SysAlert = createComponent({
  tagName: 'sys-alert',
  elementClass: SysAlertElement,
  react: React,
  events: {
    onSysDismiss: 'sys-dismiss' as EventName<CustomEvent>,
  },
})
