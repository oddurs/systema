import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import {
  SysMenu as SysMenuElement,
  SysMenuItem as SysMenuItemElement,
  SysMenuGroup as SysMenuGroupElement,
  SysMenuSeparator as SysMenuSeparatorElement,
} from '@systema/components/menu/index'

export const SysMenu = createComponent({
  tagName: 'sys-menu',
  elementClass: SysMenuElement,
  react: React,
  events: {
    onSysClose: 'sys-close' as EventName<CustomEvent>,
  },
})

export const SysMenuItem = createComponent({
  tagName: 'sys-menu-item',
  elementClass: SysMenuItemElement,
  react: React,
  events: {
    onSysSelect: 'sys-select' as EventName<CustomEvent<{ value: string }>>,
  },
})

export const SysMenuGroup = createComponent({
  tagName: 'sys-menu-group',
  elementClass: SysMenuGroupElement,
  react: React,
  events: {},
})

export const SysMenuSeparator = createComponent({
  tagName: 'sys-menu-separator',
  elementClass: SysMenuSeparatorElement,
  react: React,
  events: {},
})
