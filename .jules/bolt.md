## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2026-01-25 - [Context & Map Performance Optimization]
**Learning:** Membership checks (like `isInPlan`) in high-frequency render loops (e.g., checking marker status in `GlobalMap`) can lead to $O(N \times M)$ complexity if performed on every render using array methods like `.some()`. Furthermore, passing non-stabilized event handlers to `React.memo`'d components (like `MapMarker`) completely invalidates the memoization, forcing redundant re-renders of the entire list.

**Action:** Always convert arrays to memoized `Set`s for $O(1)$ lookups in render loops. Stabilize all context-provided functions and component-level handlers with `useCallback` to preserve the benefits of `React.memo` in heavy UI components like maps.
