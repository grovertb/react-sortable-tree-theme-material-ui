import type { ConnectDragPreview, ConnectDragSource, ConnectDropTarget } from '@nosferatu500/react-dnd'
import type { NodeData, TreeItem, TreeItemContent } from '@nosferatu500/react-sortable-tree'
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

/** Text the theme reads out to assistive technology. */
export interface ThemeLabels {
  expand: string
  collapse: string
  loading: string
  /** `title` is undefined when the node title is not plain text. */
  drag: (title: string | undefined) => string
}

/** What `generateNodeProps` may return for this theme, besides plain DOM attributes. */
export interface MaterialNodeProps {
  /** Shown before the title. */
  icons?: ReactNode
  /**
   * Shown at the end of the card. The function form tells you which row holds
   * the tree's tab stop, so the other rows can leave the tab order.
   */
  buttons?: ReactNode | ((state: { isActiveRow: boolean }) => ReactNode)
  title?: TreeItemContent
  subtitle?: TreeItemContent
  className?: string
  style?: CSSProperties
}

type DivProps = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'className' | 'style'>

export interface NodeContentRendererProps extends MaterialNodeProps, DivProps {
  node: TreeItem
  path: NodeData['path']
  treeIndex: number
  treeId: string
  scaffoldBlockPxWidth: number
  connectDragPreview: ConnectDragPreview
  connectDragSource: ConnectDragSource
  isDragging: boolean
  didDrop: boolean
  isOver: boolean
  isSettling?: boolean
  isActiveRow?: boolean
  isSearchMatch?: boolean
  isSearchFocus?: boolean
  canDrag?: boolean
  canDrop?: boolean
  draggedNode?: TreeItem
  parentNode?: TreeItem
  rowDirection?: string
  toggleChildrenVisibility?: (data: NodeData) => void
}

export interface TreeNodeRendererProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
  node: TreeItem
  path: NodeData['path']
  treeIndex: number
  treeId: string
  listIndex: number
  lowerSiblingCounts: number[]
  scaffoldBlockPxWidth: number
  rowHeight: number | ((treeIndex: number, node: TreeItem, path: NodeData['path']) => number)
  connectDropTarget: ConnectDropTarget
  isOver: boolean
  canDrop?: boolean
  draggedNode?: TreeItem
  getPrevRow?: () => unknown
  rowDirection?: string
  swapFrom?: number
  swapLength?: number
  swapDepth?: number
}

export interface PlaceholderRendererProps {
  isOver?: boolean
  canDrop?: boolean
  draggedNode?: TreeItem
}
