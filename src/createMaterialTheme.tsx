import type { ThemeProps } from '@nosferatu500/react-sortable-tree'

import { defaultLabels, LabelsContext } from './labels'
import { NodeContentRenderer } from './NodeContentRenderer'
import { PlaceholderRenderer } from './PlaceholderRenderer'
import { TreeNodeRenderer } from './TreeNodeRenderer'
import type { NodeContentRendererProps, ThemeLabels } from './types'

export interface MaterialThemeOptions {
  /** Indentation per level, in pixels. */
  scaffoldBlockPxWidth?: number
  /** Accessible names, for translating the theme. */
  labels?: Partial<ThemeLabels>
}

/**
 * Builds a theme with its own indentation or labels. Call it once, outside your
 * components: a new theme on every render would remount every row.
 */
export function createMaterialTheme({ scaffoldBlockPxWidth = 32, labels }: MaterialThemeOptions = {}): ThemeProps {
  const base = { placeholderRenderer: PlaceholderRenderer, scaffoldBlockPxWidth, treeNodeRenderer: TreeNodeRenderer }

  if (!labels) return { ...base, nodeContentRenderer: NodeContentRenderer }

  const value = { ...defaultLabels, ...labels }

  function LabelledNodeContentRenderer(props: NodeContentRendererProps) {
    return (
      <LabelsContext value={value}>
        <NodeContentRenderer {...props} />
      </LabelsContext>
    )
  }

  return { ...base, nodeContentRenderer: LabelledNodeContentRenderer }
}
