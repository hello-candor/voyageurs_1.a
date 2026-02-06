## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [Context Stability and O(N) Lookup Optimization]
**Learning:** Context providers that pass down an object with multiple functions and state values will trigger a re-render in all consumers whenever any piece of that object changes. In `TripPlannerContext`, failing to wrap dispatch functions (like `addToPlan`) in `useCallback` caused the entire application to re-render on every state update. Additionally, using `Array.prototype.some()` for membership checks (e.g., `isInPlan`) inside high-frequency render loops (like map markers) creates O(N) complexity that scales poorly.

**Action:** Stabilize context provider values by wrapping all functions in `useCallback` and the provider object in `useMemo`. For membership checks, convert arrays to memoized `Set` structures to achieve O(1) lookup performance.
