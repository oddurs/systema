import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysPagination as SysPaginationElement } from '@systema/components/pagination/index'

export const SysPagination = createComponent({
  tagName: 'sys-pagination',
  elementClass: SysPaginationElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ page: number }>>,
  },
})
