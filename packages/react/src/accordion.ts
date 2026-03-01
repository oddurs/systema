import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysAccordion as SysAccordionElement, SysAccordionItem as SysAccordionItemElement } from '@systema/components/accordion/index'

export const SysAccordion = createComponent({
  tagName: 'sys-accordion',
  elementClass: SysAccordionElement,
  react: React,
  events: {},
})

export const SysAccordionItem = createComponent({
  tagName: 'sys-accordion-item',
  elementClass: SysAccordionItemElement,
  react: React,
  events: {
    onSysOpen: 'sys-open' as EventName<CustomEvent>,
    onSysClose: 'sys-close' as EventName<CustomEvent>,
  },
})
