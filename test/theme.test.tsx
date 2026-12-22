import { createTheme, ThemeProvider } from '@mui/material/styles'
import { SortableTree, type ReactSortableTreeProps, type TreeItem } from '@nosferatu500/react-sortable-tree'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import MaterialTheme, { createMaterialTheme } from '../src'

const treeData: TreeItem[] = [
  { title: 'Layout', subtitle: 'Two blocks', expanded: true, children: [{ title: 'Header' }, { title: 'Footer' }] },
  { title: 'Pages', children: [{ title: 'Home' }] }
]

type Props = Partial<ReactSortableTreeProps> & { initial?: TreeItem[]; wrap?: (tree: ReactNode) => ReactNode }

function Tree({ initial = treeData, wrap = tree => tree, ...props }: Props) {
  const [data, setData] = useState(initial)

  return wrap(<SortableTree aria-label='Site' onChange={setData} theme={MaterialTheme} treeData={data} {...props} />)
}

const row = (name: RegExp) => screen.findByRole('treeitem', { name })
const titles = () => screen.getAllByRole('treeitem').map(item => item.querySelector('.RstMui-card')?.textContent)

describe('content', () => {
  it('shows titles, subtitles, icons and buttons', async () => {
    render(<Tree generateNodeProps={() => ({ buttons: <button type='button'>Edit</button>, icons: <i>icon</i> })} />)
    const layout = await row(/Layout/)

    expect(within(layout).getByText('Two blocks')).toBeTruthy()
    expect(within(layout).getByText('icon')).toBeTruthy()
    expect(within(layout).getByRole('button', { name: 'Edit' })).toBeTruthy()
  })

  it('calls function titles with the node position', async () => {
    render(<Tree initial={[{ title: ({ path }) => `Path ${path.join('.')}` }]} />)

    expect(await screen.findByText('Path 0')).toBeTruthy()
  })

  it('passes className, style and DOM handlers from generateNodeProps', async () => {
    const onClick = vi.fn()
    render(<Tree generateNodeProps={() => ({ className: 'mine', onClick, style: { color: 'red' } })} />)
    fireEvent.click(await screen.findByText('Header'))

    expect(onClick).toHaveBeenCalledOnce()
    expect(document.querySelector<HTMLElement>('.RstMui-card.mine')?.style.color).toBe('red')
  })

  it('does not leak drag props to the DOM', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<Tree />)
    await row(/Layout/)

    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('names each row after its text only', async () => {
    render(<Tree generateNodeProps={() => ({ buttons: <button type='button'>Edit</button> })} />)

    expect(await screen.findByRole('treeitem', { name: 'Layout Two blocks' })).toBeTruthy()
    expect(screen.getByRole('treeitem', { name: 'Header' })).toBeTruthy()
  })

  it('marks search results', async () => {
    render(<Tree searchFocusOffset={0} searchQuery='o' />)

    await waitFor(() => {
      expect(document.querySelectorAll('[data-search="focus"]')).toHaveLength(1)
      expect(document.querySelectorAll('[data-search="match"]').length).toBeGreaterThan(0)
    })
  })
})

describe('expanding', () => {
  it('expands and collapses with the button', async () => {
    const user = userEvent.setup()
    render(<Tree />)
    await row(/Pages/)
    expect(screen.queryByText('Home')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Expand' }))
    expect(screen.getByText('Home')).toBeTruthy()

    await user.click(screen.getAllByRole('button', { name: 'Collapse' })[0])
    expect(screen.queryByText('Header')).toBeNull()
  })

  it('has no button on nodes without children', async () => {
    render(<Tree initial={[{ title: 'Alone', children: [] }]} />)
    await row(/Alone/)

    expect(screen.queryByRole('button', { name: /Expand|Collapse/ })).toBeNull()
  })

  it('shows progress while children load', async () => {
    render(<Tree initial={[{ title: 'Remote', expanded: true, children: () => new Promise<TreeItem[]>(() => {}) }]} />)

    expect(await screen.findByRole('progressbar', { name: 'Loading' })).toBeTruthy()
  })
})

describe('keyboard', () => {
  it('toggles once when the expand button is activated with Enter', async () => {
    const user = userEvent.setup()
    render(<Tree />)
    await row(/Pages/)
    screen.getByRole('button', { name: 'Expand' }).focus()
    await user.keyboard('{Enter}')

    expect(screen.getByText('Home')).toBeTruthy()
  })

  it('lets Enter and Space reach the consumer buttons', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Tree generateNodeProps={() => ({ buttons: <button onClick={onClick} type='button'>Edit</button> })} />)
    within(await row(/Layout/)).getByRole('button', { name: 'Edit' }).focus()
    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(onClick).toHaveBeenCalledTimes(2)
    expect(screen.getByText('Header')).toBeTruthy()
  })

  it('tells function buttons which row is active', async () => {
    const buttons = ({ isActiveRow }: { isActiveRow: boolean }) => (
      <button tabIndex={isActiveRow ? 0 : -1} type='button'>
        Edit
      </button>
    )
    render(<Tree generateNodeProps={() => ({ buttons })} />)
    await row(/Layout/)

    expect(screen.getAllByRole('button', { name: 'Edit' }).map(button => button.tabIndex)).toEqual([0, -1, -1, -1])
  })

  it('moves a node with the drag handle', async () => {
    const user = userEvent.setup()
    render(<Tree initial={[{ title: 'One' }, { title: 'Two' }, { title: 'Three' }]} />)
    const handle = await screen.findByRole('button', { name: 'Drag One' })
    expect(handle.tabIndex).toBe(0)
    expect(screen.getByRole('button', { name: 'Drag Two' }).tabIndex).toBe(-1)

    handle.focus()
    await user.keyboard(' ')
    await user.keyboard('{ArrowDown}')
    await user.keyboard(' ')

    await waitFor(() => expect(titles()).toEqual(['Two', 'One', 'Three']))
  })
})

describe('options', () => {
  it('has no drag handle when dragging is off', async () => {
    render(<Tree canDrag={false} />)
    await row(/Layout/)

    expect(screen.queryByRole('button', { name: /Drag/ })).toBeNull()
  })

  it('sets the direction of every row', async () => {
    render(<Tree rowDirection='rtl' />)

    expect((await row(/Layout/)).getAttribute('dir')).toBe('rtl')
  })

  it('translates its labels and keeps the defaults for the rest', async () => {
    const theme = createMaterialTheme({ labels: { expand: 'Expandir', drag: title => `Mover ${title}` } })
    render(<Tree theme={theme} />)

    expect(await screen.findByRole('button', { name: 'Expandir' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Mover Layout' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Collapse' })).toBeTruthy()
  })

  it('indents each level by scaffoldBlockPxWidth', async () => {
    render(<Tree theme={createMaterialTheme({ scaffoldBlockPxWidth: 50 })} />)
    const content = (await row(/Header/)).lastElementChild as HTMLElement

    expect(content.style.insetInlineStart).toBe('50px')
  })

  it('shows the placeholder when there are no nodes', async () => {
    render(<Tree initial={[]} />)

    await waitFor(() => expect(document.querySelector('.RstMui-placeholder')).toBeTruthy())
  })

  it('takes its colors from the MUI theme', async () => {
    const dark = createTheme({ palette: { mode: 'dark', background: { paper: 'rgb(1, 2, 3)' } } })
    render(<Tree wrap={tree => <ThemeProvider theme={dark}>{tree}</ThemeProvider>} />)
    await row(/Layout/)

    expect(getComputedStyle(document.querySelector('.RstMui-card')!).backgroundColor).toBe('rgb(1, 2, 3)')
  })
})
