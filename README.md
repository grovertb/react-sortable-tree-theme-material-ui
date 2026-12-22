# React Sortable Tree Material UI theme

[![npm](https://img.shields.io/npm/v/react-sortable-tree-theme-material-ui)](https://www.npmjs.com/package/react-sortable-tree-theme-material-ui)
[![CI](https://github.com/grovertb/react-sortable-tree-theme-material-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/grovertb/react-sortable-tree-theme-material-ui/actions/workflows/ci.yml)

Material UI look for [`@nosferatu500/react-sortable-tree`](https://github.com/nosferatu500/react-sortable-tree), the maintained fork of `react-sortable-tree`. Colors, corners and fonts come from your own MUI theme.

[Live demo](https://grovertb.github.io/react-sortable-tree-theme-material-ui/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/grovertb/react-sortable-tree-theme-material-ui/next/docs/preview-dark.png">
  <img alt="A trip plan shown as a tree of outlined cards joined by connector lines" src="https://raw.githubusercontent.com/grovertb/react-sortable-tree-theme-material-ui/next/docs/preview-light.png" width="566">
</picture>

- Light and dark mode, following `ThemeProvider`
- Expand and collapse, search highlights, lazy children and drop previews
- Keyboard drag and drop, and translatable labels
- Right-to-left layouts
- TypeScript types

## Install

Version 2 needs React 19.2, MUI 7 or 9 and `@nosferatu500/react-sortable-tree` 7.

```sh
npm install react-sortable-tree-theme-material-ui @nosferatu500/react-sortable-tree @nosferatu500/react-dnd @nosferatu500/react-dnd-html5-backend @mui/material @emotion/react @emotion/styled
```

Using React 16 and the original `react-sortable-tree`? Stay on version 1: `npm install react-sortable-tree-theme-material-ui@1`.

## Usage

```tsx
import '@nosferatu500/react-sortable-tree/style.css'

import { SortableTree, type TreeItem } from '@nosferatu500/react-sortable-tree'
import { useState } from 'react'
import MaterialTheme from 'react-sortable-tree-theme-material-ui'

export function Tree() {
  const [treeData, setTreeData] = useState<TreeItem[]>([
    { title: 'Layout', subtitle: 'Two blocks', expanded: true, children: [{ title: 'Header' }, { title: 'Footer' }] }
  ])

  return (
    <div style={{ height: 400 }}>
      <SortableTree aria-label='Site' onChange={setTreeData} theme={MaterialTheme} treeData={treeData} />
    </div>
  )
}
```

The tree fills its container, so the container needs a height.

### Icons and buttons

Return them from `generateNodeProps`:

```tsx
<SortableTree
  generateNodeProps={({ node }) => ({
    icons: <FolderIcon color='primary' fontSize='small' />,
    buttons: (
      <IconButton aria-label={`Edit ${node.title}`} size='small'>
        <EditIcon fontSize='small' />
      </IconButton>
    )
  })}
  onChange={setTreeData}
  theme={MaterialTheme}
  treeData={treeData}
/>
```

| Property | Type | Description |
| --- | --- | --- |
| `icons` | `ReactNode` | Shown before the title |
| `buttons` | `ReactNode` or `({ isActiveRow }) => ReactNode` | Shown at the end of the card |
| `title`, `subtitle` | `ReactNode` or `({ node, path, treeIndex }) => ReactNode` | Replace the ones in the node |
| `className`, `style` | `string`, `CSSProperties` | Applied to the card |

Only the active row's handle and expand button are in the tab order. To do the same with your buttons, use the function form and set `tabIndex={isActiveRow ? 0 : -1}`.

Any other DOM attribute or event handler goes on the element that wraps the row content.

### Indentation and labels

`createMaterialTheme` builds a theme with your own options. Call it outside your components, because a new theme on every render remounts every row.

```tsx
import { createMaterialTheme } from 'react-sortable-tree-theme-material-ui'

const theme = createMaterialTheme({
  scaffoldBlockPxWidth: 40,
  labels: {
    expand: 'Expandir',
    collapse: 'Contraer',
    loading: 'Cargando',
    drag: title => `Mover ${title ?? 'elemento'}`
  }
})
```

The messages read out during a drag belong to the tree. Translate them with its `announcements` prop and `withTreeKeyboard`.

### Right to left

Pass `rowDirection='rtl'` to `SortableTree`.

### Custom CSS

These class names are stable: `RstMui-row`, `RstMui-handle`, `RstMui-card`, `RstMui-buttons` and `RstMui-placeholder`. The card also has `data-search` (`match` or `focus`) and, while it marks a drop position, `data-landing` (`accept` or `reject`).

## Migrating from version 1

1. Move to React 19.2 and MUI 7 or 9.
2. Replace `react-sortable-tree` with the fork and its peers, using the install command above.
3. `SortableTree` is now a named import, and its stylesheet is `@nosferatu500/react-sortable-tree/style.css`.
4. Remove `isVirtualized={false}`. The fork always virtualizes, so give the container a height.
5. Nodes with children now show an expand button. If you added your own through `icons` or `buttons`, remove it.

`theme={MaterialTheme}`, `icons`, `buttons` and `title` work as before.

## Development

```sh
npm install
npm run dev        # demo with hot reload
npm test
npm run build
```

## License

MIT
