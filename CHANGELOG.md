# Changelog

## 2.0.0

### Breaking changes

- Requires React 19.2, MUI 7 or 9 and `@nosferatu500/react-sortable-tree` 7, the maintained fork. Version 1 stays available for React 16 and the original package.
- Published as an ES module only.

### Added

- Expand and collapse button on nodes with children.
- Colors, corners and fonts from the MUI theme, including dark mode.
- Subtitles, search highlights, drop previews, connector lines and a progress indicator for lazy children.
- Keyboard drag and drop, and right-to-left layouts.
- `createMaterialTheme`, to change the indentation and translate the labels.
- TypeScript types.

### Removed

- `@material-ui/styles`, `react-virtualized`, `react-dnd-scrollzone`, `lodash.isequal`, `prop-types` and `@hot-loader/react-dom`. The package has no runtime dependencies.

## 1.x

Version 1 had no changelog of its own. See the [published versions](https://www.npmjs.com/package/react-sortable-tree-theme-material-ui?activeTab=versions).
