# Bolt's Journal - Critical Learnings

## 2025-05-14 - Initial Setup
**Learning:** Performance optimizations should be measurable and focused on high-impact areas like maps, lists, and expensive computations.
**Action:** Always verify optimizations with build checks and consider the specific architecture of the app.

## 2025-05-14 - Leaflet Marker Optimization
**Learning:** Calling `renderToStaticMarkup` inside a render loop for many Leaflet markers causes significant overhead due to repeated serialization. Memoizing markers alone isn't enough if the icon object is recreated or if the serialization still happens.
**Action:** Pre-render static icon HTML strings outside the component or in a useMemo, and use a memoized Marker component that only re-calculates the icon when essential properties change.
