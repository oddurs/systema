import { createComponent } from '@lit/react'
import React from 'react'
import { SysVisuallyHidden as SysVisuallyHiddenElement } from '@systema/components/visually-hidden/index'

export const SysVisuallyHidden = createComponent({
  tagName: 'sys-visually-hidden',
  elementClass: SysVisuallyHiddenElement,
  react: React,
  events: {},
})
