import { registerIcons } from '../registry.js'

import {
  chevronDown,
  chevronUp,
  chevronLeft,
  chevronRight,
  arrowDown,
  arrowUp,
  arrowLeft,
  arrowRight,
  externalLink,
  menu,
} from './navigation.js'

import {
  check,
  x,
  plus,
  minus,
  search,
  edit,
  trash,
  copy,
  download,
  upload,
  filter,
  sort,
  refresh,
  share,
  link,
  moreHorizontal,
  moreVertical,
} from './action.js'

import {
  info,
  warning,
  error,
  success,
  eye,
  eyeOff,
  lock,
  unlock,
  bell,
  star,
  heart,
  bookmark,
} from './status.js'

import { image, code, terminal, folder, file } from './media.js'

import {
  settings,
  user,
  home,
  mail,
  phone,
  calendar,
  clock,
  globe,
} from './general.js'

export function registerAllIcons(): void {
  registerIcons({
    // Navigation
    'chevron-down': chevronDown,
    'chevron-up': chevronUp,
    'chevron-left': chevronLeft,
    'chevron-right': chevronRight,
    'arrow-down': arrowDown,
    'arrow-up': arrowUp,
    'arrow-left': arrowLeft,
    'arrow-right': arrowRight,
    'external-link': externalLink,
    menu,

    // Action
    check,
    x,
    plus,
    minus,
    search,
    edit,
    trash,
    copy,
    download,
    upload,
    filter,
    sort,
    refresh,
    share,
    link,
    'more-horizontal': moreHorizontal,
    'more-vertical': moreVertical,

    // Status
    info,
    warning,
    error,
    success,
    eye,
    'eye-off': eyeOff,
    lock,
    unlock,
    bell,
    star,
    heart,
    bookmark,

    // Media
    image,
    code,
    terminal,
    folder,
    file,

    // General
    settings,
    user,
    home,
    mail,
    phone,
    calendar,
    clock,
    globe,
  })
}
