## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [Context O(1) Membership Lookup]
**Learning:** Membership checks (like `isInPlan`) inside high-frequency render loops (e.g. iterating over map markers or gallery items) can become a significant bottleneck as the dataset grows if they rely on O(N) array methods like `.some()` or `.includes()`. Stabilizing context function identities with `useCallback` is also critical to prevent cascading re-renders across the entire component tree when context values are updated.

**Action:** Always use a memoized `Set` for membership lookups that are consumed by list-rendering components. Stabilize all context-exported functions with `useCallback` to ensure that `useMemo` on the context value remains effective.
