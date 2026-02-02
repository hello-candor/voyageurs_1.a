## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2026-02-02 - [TripPlannerContext Membership Optimization]
**Learning:** Checking for item existence in a large array (O(N)) during a render loop—common in components like GlobalMap or Gallery—creates O(N²) complexity across the list. Even with small arrays, these redundant checks contribute to main-thread jank during interactions.

**Action:** Use a memoized `Set` for O(1) membership lookups. Additionally, stabilize all context functions with `useCallback` to prevent unnecessary re-renders of memoized children that depend on these functions.
