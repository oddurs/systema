import { createComponent } from '@lit/react'
import React from 'react'
import { SysProgress as SysProgressElement } from '@systema/components/progress/index'

export const SysProgress = createComponent({
  tagName: 'sys-progress',
  elementClass: SysProgressElement,
  react: React,
  events: {},
})
