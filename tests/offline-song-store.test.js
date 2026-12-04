'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');
const store = fs.readFileSync('js/offline-song-store.js', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');

assert.match(store, /indexedDB\.open\(DB_NAME, DB_VERSION\)/);
assert.match(store, /createObjectStore\(SONGS_STORE, \{ keyPath: 'storageKey' \}\)/);
assert.match(store, /createObjectStore\(PENDING_STORE, \{ keyPath: 'firestoreId' \}\)/);
assert.match(store, /async function migrateLegacyData\(database\)/);
assert.match(store, /await transactionDone\(tx\)[\s\S]*?countStore\(database, SONGS_STORE\)[\s\S]*?removeItem\(LEGACY_SONGS_KEY\)/,
  'La copia heredada solo se retira después de completar y verificar la migración.');
assert.match(store, /async function saveSongAndQueue\(song, operation\)[\s\S]*?transaction\(\[SONGS_STORE, PENDING_STORE\], 'readwrite'\)/,
  'Canción y cola pendiente deben persistirse en una transacción atómica.');
assert.match(store, /async function deleteSongAndQueue\(id, operation\)[\s\S]*?transaction\(\[SONGS_STORE, PENDING_STORE\], 'readwrite'\)/,
  'Eliminación y operación pendiente deben persistirse en una transacción atómica.');
assert.match(html, /async function loadLocalSongs\(\)[\s\S]*?ensureOfflineStoreReady\(\)[\s\S]*?getAllSongs\(\)/);
assert.match(html, /async function listenToSongs\(\)[\s\S]*?await loadLocalSongs\(\)[\s\S]*?if \(!songsCollection \|\| !navigator\.onLine\)/,
  'El catálogo local debe cargar antes de depender de Firebase.');
assert.match(html, /await window\.CancioneroOfflineStore\.replaceSongs\(songs\)/);
assert.match(html, /await window\.CancioneroOfflineStore\.saveSongAndQueue\(localSongData, pendingOperation\)/);
assert.match(html, /await window\.CancioneroOfflineStore\.deleteSongAndQueue\(firestoreId, pendingOperation\)/);
assert.match(html, /const pendingOperation = \{ type: 'set', firestoreId, data: songData, authUid: firebaseAuth\.currentUser\.uid \}/,
  'Cada guardado offline debe conservar la cuenta Google que lo originó.');
assert.match(html, /const pendingOperation = \{ type: 'delete', firestoreId, authUid: firebaseAuth\.currentUser\.uid \}/,
  'Cada eliminación pendiente debe conservar la cuenta administradora que la originó.');
assert.match(html, /const operationIndex = pendingFirestoreSyncItems\.findIndex\(item => item\.authUid === activeUid\)/,
  'La cola solo debe sincronizar operaciones creadas por la cuenta actualmente autenticada.');
assert.match(html, /if \(operationUid !== user\.uid\)/,
  'Una operación nunca debe reasignarse a otra cuenta si cambia la sesión.');
assert.match(html, /firebaseAuth\.currentUser\.uid !== activeUid/,
  'La identidad debe revalidarse antes de cada escritura pendiente.');
assert.match(html, /if \(operationIndex < 0\) break;/,
  'Operaciones antiguas o de otra cuenta deben permanecer pendientes, no ejecutarse bajo otra identidad.');
assert.doesNotMatch(html, /localStorage\.setItem\(['"]cancionero_lab_songs['"]/,
  'No debe volver a serializar el catálogo completo en localStorage.');
assert.doesNotMatch(html, /localStorage\.setItem\(PENDING_SYNC_KEY/,
  'La cola de sincronización no debe ocupar una clave grande de localStorage.');
assert.match(sw, /cancionero-lab-cache-v88/);
assert.match(sw, /\.\/js\/offline-song-store\.js/);

console.log('IndexedDB offline persistence and migration safeguards: all tests passed.');
