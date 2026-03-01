import { createComponent } from '@lit/react'
import React from 'react'
import { SysCard as SysCardElement } from '@systema/components/card/index'

export const SysCard = createComponent({
  tagName: 'sys-card',
  elementClass: SysCardElement,
  react: React,
  events: {},
})
