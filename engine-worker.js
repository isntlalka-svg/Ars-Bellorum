/* Stockfish 19 Lite Single-threaded worker loader.
   The single-threaded build is suitable for static hosting and iOS Safari. */
const mirror = new URL(self.location.href).searchParams.get('mirror') || 'jsdelivr';
const base = mirror === 'unpkg'
  ? 'https://unpkg.com/stockfish@19.0.2/bin'
  : 'https://cdn.jsdelivr.net/npm/stockfish@19.0.2/bin';
const engineFile = 'stockfish-19-lite-single.js';
const wasmFile = 'stockfish-19-lite-single.wasm';
self.Module = {
  locateFile(path) {
    if (path && path.endsWith('.wasm')) return `${base}/${wasmFile}`;
    return `${base}/${path}`;
  },
  onAbort(reason) {
    self.postMessage(`ENGINE_ABORT ${String(reason || 'unknown')}`);
  }
};
try {
  importScripts(`${base}/${engineFile}`);
} catch (error) {
  self.postMessage(`ENGINE_IMPORT_ERROR ${error && error.message ? error.message : String(error)}`);
}
