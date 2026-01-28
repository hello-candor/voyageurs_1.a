## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [O(1) Collection Lookups in Render Loops]
**Learning:** Using `Array.includes()` or `Array.some()` inside `useMemo` filters or component render loops results in O(N*M) complexity, which degrades visibly as lists (like activities or locations) grow. In this architecture, recurring checks against user interests and plan statuses were a primary source of micro-stuttering.
**Action:** Convert arrays used for membership checks into a memoized `Set` at the component or context level. This ensures O(1) lookup performance and significantly reduces computation time during high-frequency updates like search typing or map filtering.
