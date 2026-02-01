## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [O(1) Membership Lookups in Context]
**Learning:** Checking if an item is in a list (e.g., `isInPlan`) using `Array.prototype.some()` inside a high-frequency render loop (like a map with 100+ markers) leads to O(N*M) complexity across the component tree. This becomes a bottleneck as the user's trip plan grows.

**Action:** Maintain a memoized `Set` of IDs in the context alongside the data array. This allows for O(1) membership checks, significantly reducing the computation time for list items and map markers.
