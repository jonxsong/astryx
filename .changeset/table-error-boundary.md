---
'@astryxdesign/core': patch
---

[feature] `useTableErrorBoundary` keeps a data-driven Table usable when a cell of one of its data rows throws while it renders in the browser. That row shows one error cell across its columns and every other row renders; the row keeps its place and renders again when its item's values or the columns change. `renderError` replaces the error content, and `onError` reports each failure once. It does not cover a throw outside those cells, which still removes the Table: a column header, a `useTableGroupedRows` group header, `emptyState` content, an expanded row's detail panel, a row callback a plugin calls outside the cells (such as the selection's `getIsItemSelected`), an `idKey` function, or a server render.

@humbertovirtudes
