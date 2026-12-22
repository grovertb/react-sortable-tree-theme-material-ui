import { styled } from '@mui/material/styles'
import type { Ref } from 'react'

import { getLabelId } from './labelId'
import type { TreeNodeRendererProps } from './types'

const Root = styled('div')({
  position: 'relative',
  boxSizing: 'border-box',
  minWidth: '100%',
  whiteSpace: 'nowrap',
  '&:focus': { outline: 'none' }
})

// Every connector sits on the centre of its block, which is also the centre of
// the parent's drag handle, so the lines join the handles.
const Connector = styled('div')(({ theme }) => {
  const { palette } = theme.vars ?? theme

  return {
    position: 'absolute',
    insetBlock: 0,
    pointerEvents: 'none',
    '&[data-line="through"]::before, &[data-line="branch"]::before': {
      content: '""',
      position: 'absolute',
      insetBlock: 0,
      insetInlineStart: 'calc(50% - 1px)',
      borderInlineStart: `2px solid ${palette.divider}`
    },
    // The curve already covers the top half. Drawing it twice would show, because
    // the divider color is translucent.
    '&[data-line="branch"]::before': { top: 'calc(50% - 7px)' },
    '&[data-line="branch"]::after, &[data-line="end"]::after': {
      content: '""',
      position: 'absolute',
      boxSizing: 'border-box',
      top: 0,
      height: 'calc(50% + 1px)',
      insetInlineStart: 'calc(50% - 1px)',
      insetInlineEnd: 0,
      borderInlineStart: `2px solid ${palette.divider}`,
      borderBottom: `2px solid ${palette.divider}`,
      borderEndStartRadius: 8
    }
  }
})

const Content = styled('div')({ position: 'absolute', insetBlock: 0, insetInlineEnd: 0 })

function getLine(lowerSiblingCount: number, isLast: boolean) {
  if (isLast) return lowerSiblingCount > 0 ? 'branch' : 'end'
  return lowerSiblingCount > 0 ? 'through' : undefined
}

/** One row of the tree: indentation, connector lines and the drop target. */
export function TreeNodeRenderer({
  children,
  node,
  path,
  treeId,
  treeIndex,
  rowHeight,
  lowerSiblingCounts,
  scaffoldBlockPxWidth,
  connectDropTarget,
  rowDirection = 'ltr',
  // Read by the drag layer, not by the DOM.
  listIndex: _listIndex,
  isOver: _isOver,
  canDrop: _canDrop,
  draggedNode: _draggedNode,
  getPrevRow: _getPrevRow,
  swapFrom: _swapFrom,
  swapLength: _swapLength,
  swapDepth: _swapDepth,
  ...rowProps
}: TreeNodeRendererProps) {
  const height = typeof rowHeight === 'function' ? rowHeight(treeIndex, node, path) : rowHeight
  // The first count belongs to the root level, which needs no indentation.
  const levels = lowerSiblingCounts.slice(1)

  return (
    <Root
      aria-labelledby={getLabelId(treeId, treeIndex)}
      {...rowProps}
      className='RstMui-row'
      dir={rowDirection === 'rtl' ? 'rtl' : 'ltr'}
      ref={connectDropTarget as Ref<HTMLDivElement>}
      style={{ height }}>
      {levels.map((count, i) => {
        const line = getLine(count, i === levels.length - 1)

        return line ? (
          <Connector
            data-line={line}
            key={i}
            style={{ insetInlineStart: i * scaffoldBlockPxWidth, width: scaffoldBlockPxWidth }} />
        ) : null
      })}
      <Content style={{ insetInlineStart: levels.length * scaffoldBlockPxWidth }}>{children}</Content>
    </Root>
  )
}
