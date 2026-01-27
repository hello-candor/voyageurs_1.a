## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-14 - [Context Membership Check Optimization]
**Learning:** Using array-based membership checks (e.g., `items.some(i => i.id === id)`) inside high-frequency render paths or global contexts causes $O(N)$ overhead per check. When multiple components (like map markers) call this simultaneously, it leads to $O(N \times M)$ complexity.

**Action:** Convert frequently checked arrays to memoized `Set` objects using `useMemo`. This provides $O(1)$ lookup performance and prevents linear scaling bottlenecks as the data set grows.
