## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [O(1) Plan Membership Lookup]
**Learning:** Checking for item existence in a large list (like checking if a location is already in a trip plan) using `Array.prototype.some` or `find` creates O(N*M) complexity in render loops, where N is the number of items in the plan and M is the number of markers on the map. As plans grow, this causes noticeable lag during map interactions.

**Action:** Convert arrays to a memoized `Set` in the provider level for O(1) lookups. Stabilize all context functions with `useCallback` to ensure that memoized child components (like `React.memo` markers) don't re-render unless their specific data actually changes.
