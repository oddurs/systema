import { createComponent } from '@lit/react'
import React from 'react'
import {
  SysStack as SysStackElement,
  SysCluster as SysClusterElement,
  SysGrid as SysGridElement,
  SysContainer as SysContainerElement,
  SysCenter as SysCenterElement,
  SysSidebar as SysSidebarElement,
  SysSwitcher as SysSwitcherElement,
  SysCover as SysCoverElement,
  SysFrame as SysFrameElement,
} from '@systema/components/layout/index'

export const SysStack = createComponent({
  tagName: 'sys-stack',
  elementClass: SysStackElement,
  react: React,
  events: {},
})

export const SysCluster = createComponent({
  tagName: 'sys-cluster',
  elementClass: SysClusterElement,
  react: React,
  events: {},
})

export const SysGrid = createComponent({
  tagName: 'sys-grid',
  elementClass: SysGridElement,
  react: React,
  events: {},
})

export const SysContainer = createComponent({
  tagName: 'sys-container',
  elementClass: SysContainerElement,
  react: React,
  events: {},
})

export const SysCenter = createComponent({
  tagName: 'sys-center',
  elementClass: SysCenterElement,
  react: React,
  events: {},
})

export const SysSidebar = createComponent({
  tagName: 'sys-sidebar',
  elementClass: SysSidebarElement,
  react: React,
  events: {},
})

export const SysSwitcher = createComponent({
  tagName: 'sys-switcher',
  elementClass: SysSwitcherElement,
  react: React,
  events: {},
})

export const SysCover = createComponent({
  tagName: 'sys-cover',
  elementClass: SysCoverElement,
  react: React,
  events: {},
})

export const SysFrame = createComponent({
  tagName: 'sys-frame',
  elementClass: SysFrameElement,
  react: React,
  events: {},
})
