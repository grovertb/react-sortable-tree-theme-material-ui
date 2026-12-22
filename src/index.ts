import { createMaterialTheme } from './createMaterialTheme'

export { createMaterialTheme, type MaterialThemeOptions } from './createMaterialTheme'
export { NodeContentRenderer } from './NodeContentRenderer'
export { PlaceholderRenderer } from './PlaceholderRenderer'
export { TreeNodeRenderer } from './TreeNodeRenderer'
export type {
  MaterialNodeProps,
  NodeContentRendererProps,
  PlaceholderRendererProps,
  ThemeLabels,
  TreeNodeRendererProps
} from './types'

/** The theme with its default options: `<SortableTree theme={MaterialTheme} />`. */
const MaterialTheme = /* @__PURE__ */ createMaterialTheme()

export default MaterialTheme
