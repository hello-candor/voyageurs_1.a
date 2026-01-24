## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.
## 2026-05-15 - [Context and Map Handler Stabilization]
**Learning:** Cascading re-renders in heavy components like Leaflet maps can be triggered by unstable function references in parent contexts or local event handlers. Even if a child component is wrapped in `React.memo`, it will re-render if any prop (including function handlers) changes on every parent render. This application's `TripPlannerContext` was re-instantiating all its action functions on every render, causing the entire map and all its markers to re-render whenever the context updated.

**Action:** Always wrap context-exposed functions and high-frequency event handlers in `useCallback`. Ensure the context `value` object is stable by including all its members in its `useMemo` dependency array. Remove redundant component-level memoization that duplicates module-scope constants to save CPU cycles and reduce bundle noise.
