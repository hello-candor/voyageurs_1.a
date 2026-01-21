## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2026-01-21 - [Context & Handler Memoization]
**Learning:** Functions exported from a Context Provider that are not wrapped in `useCallback` cause all memoized consumer components to re-render whenever the Context state changes, even if the relevant data props haven't. This is especially impactful in heavy components like `GlobalMap` where many children (e.g., markers) rely on context functions for event handling.

**Action:** Always wrap Context-exported functions and event handlers passed to heavy children in `useCallback`. Extract list items into separate `React.memo` components to enable effective re-render skipping when parent state changes.
