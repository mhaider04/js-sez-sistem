// Versi satu fail: MapLibre v4 (UMD, worker terbenam) dimuatkan sebagai window.maplibregl
const m = window.maplibregl;
export default m;
export const { Map, Marker, NavigationControl, AttributionControl, setWorkerUrl } = m;
