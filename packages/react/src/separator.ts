import { createComponent } from '@lit/react'
import React from 'react'
import { SysSeparator as SysSeparatorElement } from '@systema/components/separator/index'

export const SysSeparator = createComponent({
  tagName: 'sys-separator',
  elementClass: SysSeparatorElement,
  react: React,
  events: {},
})
