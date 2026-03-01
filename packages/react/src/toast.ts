import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysToast as SysToastElement, SysToastProvider as SysToastProviderElement } from '@systema/components/toast/index'

export const SysToast = createComponent({
  tagName: 'sys-toast',
  elementClass: SysToastElement,
  react: React,
  events: {
    onSysToastAction: 'sys-toast-action' as EventName<CustomEvent<{ id: string }>>,
    onSysToastDismiss: 'sys-toast-dismiss' as EventName<CustomEvent<{ id: string }>>,
  },
})

export const SysToastProvider = createComponent({
  tagName: 'sys-toast-provider',
  elementClass: SysToastProviderElement,
  react: React,
  events: {
    onSysToastShow: 'sys-toast-show' as EventName<CustomEvent<{ id: string }>>,
  },
})
