import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysDialog as SysDialogElement } from '@systema/components/dialog/index'

export const SysDialog = createComponent({
  tagName: 'sys-dialog',
  elementClass: SysDialogElement,
  react: React,
  events: {
    onSysOpen: 'sys-open' as EventName<CustomEvent<{ modal: boolean }>>,
    onSysClose: 'sys-close' as EventName<CustomEvent<{ returnValue: string }>>,
    onSysCancel: 'sys-cancel' as EventName<CustomEvent>,
  },
})
