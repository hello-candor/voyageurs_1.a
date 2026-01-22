## 2025-05-14 - [React-Leaflet Marker Optimization]
**Learning:** Using `renderToStaticMarkup` inside a render loop for Leaflet markers (specifically `L.divIcon`) causes significant overhead because it re-serializes React components to strings on every frame or update. In this application's "Explore" map, which can display dozens of markers, this led to measurable main-thread blocking during map interactions and filtering.

**Action:** Always pre-render static marker icons as HTML strings outside the component lifecycle. Use `React.memo` for individual Marker components and `useMemo` for the `L.divIcon` instance to prevent expensive Leaflet object re-instantiation and redundant DOM updates.

## 2025-05-15 - [Stable Callback references for React.memo]
**Learning:** Even if a component is wrapped in `React.memo`, it will still re-render if its parent passes a non-stable function (inline or non-memoized callback) as a prop. In the `GlobalMap`, the `handleMarkerClick` was being re-created on every keystroke in the search bar, forcing dozens of markers to re-render despite no change in their individual state.

**Action:** Always memoize event handlers with `useCallback` when they are passed to memoized children. Ensure that root context actions (like `TripPlannerContext`) are also stable to prevent cascading re-renders across the entire component tree.
