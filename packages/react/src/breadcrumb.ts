import { createComponent } from '@lit/react'
import React from 'react'
import { SysBreadcrumb as SysBreadcrumbElement, SysBreadcrumbItem as SysBreadcrumbItemElement } from '@systema/components/breadcrumb/index'

export const SysBreadcrumb = createComponent({
  tagName: 'sys-breadcrumb',
  elementClass: SysBreadcrumbElement,
  react: React,
  events: {},
})

export const SysBreadcrumbItem = createComponent({
  tagName: 'sys-breadcrumb-item',
  elementClass: SysBreadcrumbItemElement,
  react: React,
  events: {},
})
