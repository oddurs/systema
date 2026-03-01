import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import {
  SysTabs as SysTabsElement,
  SysTab as SysTabElement,
  SysTabPanel as SysTabPanelElement,
} from '@systema/components/tabs/index'

export const SysTabs = createComponent({
  tagName: 'sys-tabs',
  elementClass: SysTabsElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ tab: string; panel: string }>>,
    onSysClose: 'sys-close' as EventName<CustomEvent<{ tab: typeof SysTabElement.prototype }>>,
  },
})

export const SysTab = createComponent({
  tagName: 'sys-tab',
  elementClass: SysTabElement,
  react: React,
  events: {
    onSysClose: 'sys-close' as EventName<CustomEvent<{ tab: typeof SysTabElement.prototype }>>,
  },
})

export const SysTabPanel = createComponent({
  tagName: 'sys-tab-panel',
  elementClass: SysTabPanelElement,
  react: React,
  events: {},
})
