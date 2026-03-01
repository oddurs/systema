import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysSlider as SysSliderElement } from '@systema/components/slider/index'

export const SysSlider = createComponent({
  tagName: 'sys-slider',
  elementClass: SysSliderElement,
  react: React,
  events: {
    onSysInput: 'sys-input' as EventName<CustomEvent<{ value: number }>>,
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value: number }>>,
  },
})
