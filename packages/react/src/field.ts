import { createComponent } from '@lit/react'
import React from 'react'
import { SysField as SysFieldElement } from '@systema/components/field/index'

export const SysField = createComponent({
  tagName: 'sys-field',
  elementClass: SysFieldElement,
  react: React,
  events: {},
})
