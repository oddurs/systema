import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysRadioGroup as SysRadioGroupElement, SysRadio as SysRadioElement } from '@systema/components/radio-group/index'

export const SysRadioGroup = createComponent({
  tagName: 'sys-radio-group',
  elementClass: SysRadioGroupElement,
  react: React,
  events: {
    onSysChange: 'sys-change' as EventName<CustomEvent<{ value: string }>>,
  },
})

export const SysRadio = createComponent({
  tagName: 'sys-radio',
  elementClass: SysRadioElement,
  react: React,
  events: {},
})
