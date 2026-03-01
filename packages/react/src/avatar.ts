import { createComponent, type EventName } from '@lit/react'
import React from 'react'
import { SysAvatar as SysAvatarElement, SysAvatarGroup as SysAvatarGroupElement } from '@systema/components/avatar/index'

export const SysAvatar = createComponent({
  tagName: 'sys-avatar',
  elementClass: SysAvatarElement,
  react: React,
  events: {
    onSysAvatarError: 'sys-avatar-error' as EventName<CustomEvent<{ src: string }>>,
  },
})

export const SysAvatarGroup = createComponent({
  tagName: 'sys-avatar-group',
  elementClass: SysAvatarGroupElement,
  react: React,
  events: {},
})
