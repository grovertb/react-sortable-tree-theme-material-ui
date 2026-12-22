import { createContext } from 'react'

import type { ThemeLabels } from './types'

export const defaultLabels: ThemeLabels = {
  expand: 'Expand',
  collapse: 'Collapse',
  loading: 'Loading',
  drag: title => (title ? `Drag ${title}` : 'Drag item')
}

export const LabelsContext = createContext<ThemeLabels>(defaultLabels)
