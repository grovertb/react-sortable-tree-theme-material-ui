import AccountBalance from '@mui/icons-material/AccountBalanceOutlined'
import Check from '@mui/icons-material/Check'
import Close from '@mui/icons-material/Close'
import ContentCopy from '@mui/icons-material/ContentCopy'
import DirectionsWalk from '@mui/icons-material/DirectionsWalk'
import Event from '@mui/icons-material/EventOutlined'
import Restaurant from '@mui/icons-material/RestaurantOutlined'
import Terrain from '@mui/icons-material/TerrainOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import IconButton from '@mui/material/IconButton'
import InputBase from '@mui/material/InputBase'
import Link from '@mui/material/Link'
import { alpha, createTheme, darken, lighten, ThemeProvider, type Theme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { removeNodeAtPath, SortableTree, type TreeItem } from '@nosferatu500/react-sortable-tree'
import { useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

import MaterialTheme from '../src'
import { trip, type Kind, type Stop } from './trip'

const REPO = 'https://github.com/grovertb/react-sortable-tree-theme-material-ui'
const TREE_REPO = 'https://github.com/nosferatu500/react-sortable-tree'
const INSTALL = 'npm install react-sortable-tree-theme-material-ui @nosferatu500/react-sortable-tree'
const LINK = { fontWeight: 600, textDecorationColor: 'currentColor', textUnderlineOffset: 4 }
const GUTTER = { xs: 3, sm: 5, lg: 7 }
const MONO = '"Spline Sans Mono Variable", monospace'

const COLORS = { Brick: '#c23a1c', Pine: '#0b6650', Plum: '#7b2b69', Cobalt: '#1d4fc4' }
const CORNERS = { Square: 0, Soft: 8, Round: 20 }
const ICONS: Record<Kind, typeof Event> = {
  day: Event,
  food: Restaurant,
  museum: AccountBalance,
  ruins: Terrain,
  walk: DirectionsWalk
}

interface Settings {
  color: keyof typeof COLORS
  corners: keyof typeof CORNERS
  mode: 'light' | 'dark'
  direction: 'ltr' | 'rtl'
}

function buildTheme({ color, corners, mode }: Settings) {
  const main = COLORS[color]
  const dark = mode === 'dark'

  return createTheme({
    palette: {
      mode,
      contrastThreshold: 4.5,
      // The ground stays saturated in both modes; only the sheet turns dark.
      background: dark
        ? { default: darken(main, 0.62), paper: darken(main, 0.86) }
        : { default: main, paper: '#ffffff' },
      primary: { main: dark ? lighten(main, 0.45) : main }
    },
    shape: { borderRadius: CORNERS[corners] },
    typography: { fontFamily: '"Schibsted Grotesk Variable", sans-serif', button: { textTransform: 'none' } }
  })
}

/** Repaints the page as a circle that grows from the pressed control. */
function reveal(event: MouseEvent, update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  const box = event.currentTarget.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  document
    .startViewTransition(() => flushSync(update))
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    )
    // A second press skips the running transition. The update still applies.
    .catch(() => {})
}

function Choice<T extends string>(props: {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T, event: MouseEvent) => void
  render?: (option: T) => ReactNode
}) {
  return (
    <Box aria-label={props.label} role='group' sx={{ display: 'contents' }}>
      <Typography component='span' sx={{ fontSize: 15 }}>
        {props.label}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {props.options.map(option => (
          <ButtonBase
            aria-pressed={option === props.value}
            key={option}
            onClick={event => props.onChange(option, event)}
            sx={{
              gap: 1,
              minHeight: 36,
              px: 1.5,
              border: '1.5px solid transparent',
              borderRadius: 1,
              font: 'inherit',
              fontSize: 15,
              fontWeight: 500,
              '&:hover': { borderColor: 'color-mix(in srgb, currentColor 40%, transparent)' },
              '&[aria-pressed="true"]': { borderColor: 'currentColor' },
              '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 2 }
            }}>
            {props.render?.(option)}
            {option}
          </ButtonBase>
        ))}
      </Box>
    </Box>
  )
}

function CopyInstall() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(INSTALL)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        width: 'fit-content',
        maxWidth: '100%',
        pl: 2,
        pr: 0.5,
        py: 0.5,
        border: '1.5px solid currentColor',
        borderRadius: 1
      }}>
      <Box component='code' sx={{ overflowX: 'auto', fontFamily: MONO, fontSize: 14, whiteSpace: 'nowrap' }}>
        {INSTALL}
      </Box>
      <IconButton aria-label={copied ? 'Copied' : 'Copy install command'} color='inherit' onClick={copy}>
        {copied ? <Check fontSize='small' /> : <ContentCopy fontSize='small' />}
      </IconButton>
    </Box>
  )
}

/** Moves focus to a row, after React has rendered it. */
function focusRow(index: number) {
  setTimeout(() => {
    const last = document.querySelectorAll('[data-rst-row]').length - 1
    document.querySelector<HTMLElement>(`[data-rst-row="${Math.min(index, last)}"]`)?.focus()
  })
}

function snippet({ corners, mode, direction }: Settings, { palette }: Theme) {
  const background = mode === 'dark' ? `\n    background: { paper: '${palette.background.paper}' },` : ''

  return `import '@nosferatu500/react-sortable-tree/style.css'
import { SortableTree } from '@nosferatu500/react-sortable-tree'
import MaterialTheme from 'react-sortable-tree-theme-material-ui'

const theme = createTheme({
  palette: {
    mode: '${mode}',${background}
    primary: { main: '${palette.primary.main}' }
  },
  shape: { borderRadius: ${CORNERS[corners]} }
})

<ThemeProvider theme={theme}>
  <SortableTree
    theme={MaterialTheme}
    treeData={treeData}
    onChange={setTreeData}${direction === 'rtl' ? `\n    rowDirection='rtl'` : ''}
  />
</ThemeProvider>`
}

export function App() {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true })
  const [settings, setSettings] = useState<Settings>({
    color: 'Brick',
    corners: 'Soft',
    direction: 'ltr',
    mode: prefersDark ? 'dark' : 'light'
  })
  const [treeData, setTreeData] = useState(trip)
  const [query, setQuery] = useState('')
  const theme = useMemo(() => buildTheme(settings), [settings])
  const ground = theme.palette.background.default
  const ink = theme.palette.getContrastText(ground)
  const set = (change: Partial<Settings>) => setSettings(current => ({ ...current, ...change }))

  const remove = (path: number[], treeIndex: number) => {
    setTreeData(data => removeNodeAtPath({ getNodeKey: item => item.treeIndex, path, treeData: data }))
    focusRow(treeIndex)
  }
  const reset = () => {
    setTreeData(trip)
    focusRow(0)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          ':root': { colorScheme: settings.mode },
          '::selection': { backgroundColor: ink, color: ground },
          '::view-transition-old(root), ::view-transition-new(root)': { animation: 'none', mixBlendMode: 'normal' }
        }}
      />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 6fr)' },
          gridTemplateRows: { md: 'auto auto 1fr' },
          rowGap: 5,
          minHeight: '100dvh',
          color: ink
        }}>
          <Box component='header' sx={{ px: GUTTER, pt: GUTTER }}>
            <Typography
              component='h1'
              sx={{
                maxWidth: '11ch',
                fontSize: 'clamp(2.6rem, 5vw, 4.75rem)',
                fontWeight: 800,
                letterSpacing: '-0.035em',
                lineHeight: 0.98,
                textWrap: 'balance'
              }}>
              A sortable tree that wears your MUI theme
            </Typography>
            <Typography sx={{ maxWidth: '46ch', mt: 3, mb: 3, fontSize: 18, lineHeight: 1.5 }}>
              A theme for{' '}
              <Link color='inherit' href={TREE_REPO} sx={LINK}>
                @nosferatu500/react-sortable-tree
              </Link>
              , the React 19 fork. Drag the stops of this trip to replan it, then change the
              theme and watch the tree follow.
            </Typography>
            <CopyInstall />
            <Typography sx={{ mt: 2 }}>
              <Link color='inherit' href={REPO} sx={LINK}>
                Source on GitHub
              </Link>
              , by{' '}
              <Link color='inherit' href='https://github.com/grovertb' sx={LINK}>
                grovertb
              </Link>
            </Typography>
          </Box>

        <Box
          component='main'
          sx={{
            gridColumn: { md: 2 },
            gridRow: { md: '1 / 4' },
            alignSelf: 'start',
            position: { md: 'sticky' },
            top: 0,
            display: 'flex',
            flexDirection: 'column',
            height: { xs: 640, md: '100dvh' },
            p: { xs: 2, sm: 4 },
            bgcolor: 'background.paper',
            color: 'text.primary'
          }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2 }}>
            <Typography component='h2' sx={{ flex: '1 1 auto', fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em' }}>
              A weekend in Lima
            </Typography>
            <InputBase
              inputProps={{ 'aria-label': 'Find a stop' }}
              onChange={event => setQuery(event.target.value)}
              placeholder='Find a stop'
              sx={{
                width: 180,
                height: 40,
                px: 1.5,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
                '&.Mui-focused': { borderColor: 'primary.main' },
                '& ::placeholder': { color: 'text.secondary', opacity: 1 }
              }}
              type='search'
              value={query}
            />
            <Button disabled={treeData === trip} onClick={reset}>
              Reset
            </Button>
          </Box>
          <Box sx={{ flex: 1, minHeight: 0 }}>
            <SortableTree<Stop>
              aria-label='A weekend in Lima'
              generateNodeProps={({ node, path, treeIndex }) => {
                const Icon = ICONS[node.kind]

                return {
                  icons: <Icon fontSize='small' sx={{ color: 'primary.main' }} />,
                  buttons: ({ isActiveRow }: { isActiveRow: boolean }) => (
                    <IconButton
                      aria-label={`Remove ${String(node.title)}`}
                      onClick={() => remove(path, treeIndex)}
                      size='small'
                      tabIndex={isActiveRow ? 0 : -1}>
                      <Close fontSize='small' />
                    </IconButton>
                  )
                }
              }}
              innerStyle={{ scrollbarColor: `${alpha(theme.palette.text.primary, 0.3)} transparent`, scrollbarWidth: 'thin' }}
              onChange={setTreeData as (data: TreeItem<Stop>[]) => void}
              rowDirection={settings.direction}
              searchFocusOffset={query ? 0 : undefined}
              searchQuery={query}
              theme={MaterialTheme}
              treeData={treeData}
            />
          </Box>
          <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: 14 }}>
            Without a mouse: focus a handle, press Space, move with the arrow keys and press Space again.
          </Typography>
        </Box>

          <Box component='section'
            aria-label='Theme'
            sx={{
              display: 'grid',
              gridTemplateColumns: 'auto minmax(0, 1fr)',
              alignItems: 'center',
              columnGap: 2,
              rowGap: 1,
              px: GUTTER
            }}>
            <Choice
              label='Color'
              onChange={(color, event) => reveal(event, () => set({ color }))}
              options={Object.keys(COLORS) as Settings['color'][]}
              render={color => (
                <Box
                  component='span'
                  sx={{ width: 16, height: 16, bgcolor: COLORS[color], border: '1.5px solid currentColor', borderRadius: '50%' }}
                />
              )}
              value={settings.color}
            />
            <Choice
              label='Mode'
              onChange={(mode, event) => reveal(event, () => set({ mode: mode === 'Dark' ? 'dark' : 'light' }))}
              options={['Light', 'Dark']}
              value={settings.mode === 'dark' ? 'Dark' : 'Light'}
            />
            <Choice
              label='Corners'
              onChange={corners => set({ corners })}
              options={Object.keys(CORNERS) as Settings['corners'][]}
              value={settings.corners}
            />
            <Choice
              label='Direction'
              onChange={direction => set({ direction: direction === 'Left to right' ? 'ltr' : 'rtl' })}
              options={['Left to right', 'Right to left']}
              value={settings.direction === 'rtl' ? 'Right to left' : 'Left to right'}
            />
          </Box>

          <Box component='footer' sx={{ minWidth: 0, px: GUTTER, pb: GUTTER }}>
            <Box
              component='pre'
              tabIndex={0}
              sx={{ overflowX: 'auto', m: 0, fontFamily: MONO, fontSize: 13.5, lineHeight: 1.6, scrollbarColor: `${ink} transparent`, scrollbarWidth: 'thin' }}>
              {snippet(settings, theme)}
            </Box>
            <Link
              color='inherit'
              href={`#readme`}
              sx={{ ...LINK, display: 'inline-block', mt: 3 }}>
              Read the docs on GitHub
            </Link>
          </Box>
      </Box>
    </ThemeProvider>
  )
}
