import { styled } from '@mui/material/styles'

import type { PlaceholderRendererProps } from './types'

const Root = styled('div')(({ theme }) => {
  const { palette, shape } = theme.vars ?? theme

  return {
    boxSizing: 'border-box',
    height: 62,
    margin: '6px 0',
    border: `2px dashed ${palette.divider}`,
    borderRadius: shape.borderRadius,
    '&[data-state="accept"]': { borderColor: palette.primary.main, backgroundColor: palette.action.hover },
    '&[data-state="reject"]': { borderColor: palette.error.main }
  }
})

/** Shown in place of the list when the tree has no nodes. */
export function PlaceholderRenderer({ isOver = false, canDrop = false }: PlaceholderRendererProps) {
  const state = isOver ? (canDrop ? 'accept' : 'reject') : canDrop ? 'accept' : 'idle'

  return <Root className='RstMui-placeholder' data-state={state} />
}
