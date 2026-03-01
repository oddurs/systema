import { createComponent } from '@lit/react'
import React from 'react'
import { SysSkeleton as SysSkeletonElement } from '@systema/components/skeleton/index'

export const SysSkeleton = createComponent({
  tagName: 'sys-skeleton',
  elementClass: SysSkeletonElement,
  react: React,
  events: {},
})
