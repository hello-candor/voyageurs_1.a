## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - Optimizing Marker Lookups and Handler Stability
**Learning:** Even with memoized markers, parent re-renders caused by search inputs can trigger unnecessary updates if event handlers aren't stabilized with `useCallback` and list lookups remain O(N).
**Action:** Use `useCallback` for map event handlers and `useMemo` to create Sets for O(1) status lookups in high-frequency render loops.
