import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysBadge as SysBadgeElement } from '@systema/components/badge/index'

export const SysBadge = createComponent({
  tagName: 'sys-badge',
  elementClass: SysBadgeElement,
  react: React,
  events: {
    onSysDismiss: 'sys-dismiss' as EventName<CustomEvent>,
  },
})
