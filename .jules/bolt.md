## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [Search Filtering and Membership Lookup Optimization]
**Learning:** Heavy filtering of large datasets (like map markers) based on text input can cause typing lag if performed synchronously on the main thread. Additionally, checking status (like 'is interest') using `.includes()` on arrays inside a `.map()` loop results in $O(N*M)$ complexity, which degrades quickly.

**Action:** Use `useDeferredValue` for search inputs to decouple high-frequency typing from expensive filtering logic. Convert status arrays to `Set` objects via `useMemo` to achieve $O(1)$ lookups during list rendering.
