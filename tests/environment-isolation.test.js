const fs = require('fs');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
const offlineStore = fs.readFileSync('js/offline-song-store.js', 'utf8');

// El laboratorio no debe leer ni escribir las claves locales de producción.
for (const key of [
  'cancionero_lab_songs',
  'cancionero_lab_song_set',
  'cancionero_lab_notation',
  'cancionero_lab_firestore_pending_sync_v1',
  'cancionero_lab_song_set_transpose_v1',
  'cancionero_lab_song_set_sequences_v1'
]) {
  assert((index + offlineStore).includes(key), `Falta la clave aislada de laboratorio: ${key}`);
}
for (const sharedKey of ['church_songs', 'church_song_set', 'church_notation']) {
  assert(!index.includes(sharedKey), `El laboratorio todavía usa la clave compartida: ${sharedKey}`);
}

// El Service Worker solo limpia sus propias cachés y la caché anterior conocida del laboratorio.
assert(serviceWorker.includes("const CACHE_NAME = 'cancionero-lab-cache-v104'"));
assert(serviceWorker.includes("'./projection.html'"), 'La página de proyección debe estar disponible desde la caché de laboratorio.');
assert(serviceWorker.includes("const LEGACY_CACHE_NAMES = ['cancionero-cache-v65']"));
assert(serviceWorker.includes("cacheName.startsWith('cancionero-lab-cache-')"));
assert(serviceWorker.includes('LEGACY_CACHE_NAMES.includes(cacheName)'));


assert(index.includes('function readCachedSongsForMiSet()'));
// Firestore no debe duplicar el catálogo offline: Cancionero usa su propia IndexedDB.
assert(!index.includes('db.enablePersistence('), 'No activar una segunda caché persistente completa en Safari.');
assert(index.includes('Las escrituras offline usan pendingSync') || index.includes('Las escrituras offline usan pendingSync.'), 'La cola local debe seguir siendo la ruta de escrituras offline.');
assert(index.includes('const cachedSetSongs = await readCachedSongsForMiSet()'));
assert(!index.includes('cleanedSetIds'));
assert(index.includes('window.CancioneroCatalogOrder.filterAndSort(songs, currentCatalogFilter)'));
assert(index.includes('await loadLocalSongs();'));
assert(index.includes("if (!songsCollection || !navigator.onLine)"));
assert(index.includes('data-row-split-id'));
assert(index.includes('./js/catalog-order.js'));
assert(index.includes('./js/catalog-assignment.js'));
assert(serviceWorker.includes('./js/catalog-assignment.js'));
assert(index.includes('<script src="./js/offline-song-store.js"></script>'));
assert(serviceWorker.includes('./js/offline-song-store.js'));
assert(serviceWorker.includes('./js/catalog-order.js'));
assert(index.includes('./js/himnoteca-importer.js'));
assert(serviceWorker.includes('./js/himnoteca-importer.js'));
assert(index.includes('const draft = ensureStructuredDraft();\n    if (!draft || !window.ChordModel'));
assert(index.includes('v1.6.7 · Proyección sigue el último bloque · (PRUEBAS)'));
assert(index.includes("navigator.serviceWorker.addEventListener('controllerchange'"));
assert(serviceWorker.includes('fetchWithTimeout(request, timeoutMs = 2500)'));
assert(serviceWorker.includes('isValidAppShellResponse(networkResponse)'));
assert(serviceWorker.includes("cache.put('./index.html', patchedResponse.clone())"));

console.log('Laboratory storage, startup, and cache checks passed.');
