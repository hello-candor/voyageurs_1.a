## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [Trip Planner Membership Lookup Optimization]
**Learning:** Frequent membership checks (e.g., `isInPlan`) inside high-frequency render loops like the Global Map's marker list can become a bottleneck as the plan grows. Using `Array.some()` results in O(N*M) complexity across the list, where M is the plan size.

**Action:** Transition membership lookups to use a memoized `Set`. This reduces lookup time from O(M) to O(1) per call. Additionally, stabilizing context functions with `useCallback` prevents unnecessary downstream re-renders in memoized components.
