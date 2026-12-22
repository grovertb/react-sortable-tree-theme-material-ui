import ButtonBase from '@mui/material/ButtonBase'
import CircularProgress from '@mui/material/CircularProgress'
import { styled } from '@mui/material/styles'
import { isDescendant, type TreeItemContent } from '@nosferatu500/react-sortable-tree'
import { useContext, type KeyboardEvent, type Ref } from 'react'

import { getLabelId } from './labelId'
import { LabelsContext } from './labels'
import type { NodeContentRendererProps } from './types'

const Root = styled('div')({
  display: 'flex',
  alignItems: 'center',
  boxSizing: 'border-box',
  height: '100%',
  paddingBlock: 4
})

const Handle = styled('div')(({ theme }) => {
  const { palette, shape } = theme.vars ?? theme

  return {
    position: 'relative',
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: palette.text.secondary,
    borderRadius: shape.borderRadius,
    '&[role="button"]': { cursor: 'grab', touchAction: 'none' },
    '&[role="button"]:hover': { color: palette.text.primary },
    '&:focus-visible': { outline: `2px solid ${palette.primary.main}`, outlineOffset: -2 }
  }
})

// Joins the handle with the first child's connector.
const Stem = styled('span')(({ theme }) => ({
  position: 'absolute',
  top: 'calc(50% + 14px)',
  bottom: -4,
  insetInlineStart: 'calc(50% - 1px)',
  borderInlineStart: `2px solid ${(theme.vars ?? theme).palette.divider}`
}))

const Card = styled('div')(({ theme }) => {
  const { palette, shape } = theme.vars ?? theme

  return {
    display: 'flex',
    flex: '1 1 auto',
    alignItems: 'center',
    gap: 8,
    boxSizing: 'border-box',
    minWidth: 0,
    height: '100%',
    paddingInline: '12px 8px',
    color: palette.text.primary,
    backgroundColor: palette.background.paper,
    border: `1px solid ${palette.divider}`,
    borderRadius: shape.borderRadius,
    transition: theme.transitions.create(['border-color', 'opacity'], { duration: theme.transitions.duration.shortest }),
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    '[role="treeitem"]:focus-visible &': { outline: `2px solid ${palette.primary.main}`, outlineOffset: -2 },
    '&[data-search="match"]': { borderColor: palette.primary.main },
    '&[data-search="focus"]': { borderColor: palette.primary.main, boxShadow: `inset 0 0 0 1px ${palette.primary.main}` },
    '&[aria-busy="true"]': { opacity: 0.6, cursor: 'progress' },
    '&[data-landing]': { borderStyle: 'dashed', backgroundColor: palette.action.hover, borderColor: palette.primary.main },
    '&[data-landing="reject"]': { borderColor: palette.error.main },
    // The text stays: a keyboard drag has no drag image to show what is moving.
    '&[data-landing] > button, &[data-landing] > .RstMui-buttons': { visibility: 'hidden' }
  }
})

const Toggle = styled(ButtonBase)(({ theme }) => {
  const { palette } = theme.vars ?? theme

  return {
    flexShrink: 0,
    width: 28,
    height: 28,
    marginInlineStart: -6,
    borderRadius: '50%',
    color: palette.text.secondary,
    '&:hover': { backgroundColor: palette.action.hover },
    '&.Mui-focusVisible': { outline: `2px solid ${palette.primary.main}` },
    '& svg': {
      transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shorter }),
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
    },
    '.RstMui-row[dir="rtl"] & svg': { transform: 'rotate(180deg)' },
    '&[aria-expanded="true"] svg': { transform: 'rotate(90deg)' }
  }
})

const Slot = styled('div')({ display: 'flex', flexShrink: 0, alignItems: 'center', gap: 4 })

const Label = styled('div')({
  flex: '1 1 auto',
  minWidth: 0,
  '& > *': { overflow: 'hidden', textOverflow: 'ellipsis' }
})

const Title = styled('div')(({ theme }) => ({ ...theme.typography.body2, fontWeight: theme.typography.fontWeightMedium }))

const Subtitle = styled('div')(({ theme }) => ({
  ...theme.typography.caption,
  color: (theme.vars ?? theme).palette.text.secondary
}))

const DRAG_PATH =
  'M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z'
const CHEVRON_PATH = 'M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z'

function Icon({ path, size }: { path: string; size: number }) {
  return (
    <svg aria-hidden='true' fill='currentColor' height={size} viewBox='0 0 24 24' width={size}>
      <path d={path} />
    </svg>
  )
}

/**
 * The tree toggles the row on Enter and Space from anywhere inside it and
 * cancels the event, which would stop the consumer's own buttons from working.
 */
function keepActivationKeys(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') event.stopPropagation()
}

/** The card, its drag handle and its expand button. */
export function NodeContentRenderer({
  node,
  path,
  treeId,
  treeIndex,
  scaffoldBlockPxWidth,
  connectDragPreview,
  connectDragSource,
  toggleChildrenVisibility,
  draggedNode,
  isDragging,
  didDrop,
  isSettling = false,
  isActiveRow = false,
  isSearchMatch = false,
  isSearchFocus = false,
  canDrag = false,
  canDrop = false,
  icons,
  buttons,
  title = node.title,
  subtitle = node.subtitle,
  className,
  style,
  // Read by the drag layer, not by the DOM.
  isOver: _isOver,
  parentNode: _parentNode,
  rowDirection: _rowDirection,
  ...rootProps
}: NodeContentRendererProps) {
  const labels = useContext(LabelsContext)
  const isLazy = typeof node.children === 'function'
  const hasChildren = isLazy || (node.children?.length ?? 0) > 0
  const isLoading = isLazy && node.expanded === true
  const isLanding = isDragging && !didDrop
  const tabIndex = isActiveRow ? 0 : -1
  const width = scaffoldBlockPxWidth
  const render = (content: TreeItemContent | undefined) =>
    typeof content === 'function' ? content({ node, path, treeIndex }) : content
  const search = isSearchFocus ? 'focus' : isSearchMatch ? 'match' : undefined
  const landing = isLanding ? (canDrop ? 'accept' : 'reject') : undefined

  return (
    <Root {...rootProps}>
      {isLoading ? (
        <Handle style={{ width }}>
          <CircularProgress aria-label={labels.loading} size={18} />
        </Handle>
      ) : canDrag ? (
        <Handle
          aria-label={labels.drag(typeof node.title === 'string' ? node.title : undefined)}
          className='RstMui-handle'
          ref={connectDragSource as Ref<HTMLDivElement>}
          role='button'
          style={{ width }}
          tabIndex={tabIndex}>
          <Icon path={DRAG_PATH} size={20} />
          {hasChildren && node.expanded && !isDragging ? <Stem /> : null}
        </Handle>
      ) : (
        <Handle style={{ width }}>{hasChildren && node.expanded ? <Stem style={{ top: '50%' }} /> : null}</Handle>
      )}
      <Card
        aria-busy={isSettling || undefined}
        className={['RstMui-card', className].filter(Boolean).join(' ')}
        data-landing={landing}
        data-search={search}
        ref={connectDragPreview as Ref<HTMLDivElement>}
        style={{ opacity: draggedNode && isDescendant(draggedNode, node) ? 0.5 : undefined, ...style }}>
        {hasChildren && toggleChildrenVisibility ? (
          <Toggle
            aria-expanded={node.expanded === true}
            aria-label={node.expanded ? labels.collapse : labels.expand}
            onClick={() => toggleChildrenVisibility({ node, path, treeIndex })}
            tabIndex={tabIndex}>
            <Icon path={CHEVRON_PATH} size={20} />
          </Toggle>
        ) : null}
        {icons ? <Slot>{icons}</Slot> : null}
        <Label id={getLabelId(treeId, treeIndex)}>
          <Title>{render(title)}</Title>
          {subtitle ? <Subtitle>{render(subtitle)}</Subtitle> : null}
        </Label>
        {buttons ? (
          <Slot className='RstMui-buttons' onKeyDown={keepActivationKeys}>
            {typeof buttons === 'function' ? buttons({ isActiveRow }) : buttons}
          </Slot>
        ) : null}
      </Card>
    </Root>
  )
}
