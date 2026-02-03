## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [Deferred State Filtering for Map Markers]
**Learning:** In maps with high marker density (like the GlobalMap), filtering the marker list synchronously on every keystroke in a search input can block the main thread and cause typing lag. This is because each filter update triggers a re-render of the entire Marker set, which involves Leaflet DOM manipulations.

**Action:** Use `useDeferredValue` for search queries that drive large-scale list filtering. This allows the search input to remain responsive by prioritizing the input update over the background filtering process. Combine this with `useCallback` on event handlers passed to `React.memo`-wrapped markers to minimize the number of markers that actually need to re-render.
