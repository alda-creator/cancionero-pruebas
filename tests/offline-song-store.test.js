'use strict';
const Backup = require('../js/backup-manager.js');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { assertLabCacheVersion } = require('./lab-version-contract');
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
assert.match(store, /pendingStore\.get\(String\(operation\.firestoreId\)\)[\s\S]*?existing\.authUid !== operation\.authUid[\s\S]*?tx\.abort\(\)/,
  'IndexedDB debe rechazar atómicamente una operación si ya existe un cambio de otra cuenta para el mismo canto.');
assert.match(store, /if \(!operation \|\| !operation\.firestoreId \|\| !operation\.authUid\)/,
  'No deben persistirse operaciones nuevas sin identidad de origen.');
assert.match(store, /async function deleteSongAndQueue\(id, operation\)[\s\S]*?existing\.authUid !== operation\.authUid/,
  'La eliminación también debe respetar la identidad de cualquier operación pendiente existente.');
assert.match(store, /async function putPending\(operation\)[\s\S]*?store\.get\(String\(operation\.firestoreId\)\)[\s\S]*?existing\.authUid !== operation\.authUid[\s\S]*?tx\.abort\(\)[\s\S]*?store\.put\(operation\)/,
  'Las escrituras auxiliares de la cola también deben impedir que una cuenta reemplace operaciones de otra o legacy sin UID.');
assert.match(html, /async function loadLocalSongs\(\)[\s\S]*?ensureOfflineStoreReady\(\)[\s\S]*?getAllSongs\(\)/);
assert.match(html, /async function listenToSongs\(\)[\s\S]*?await loadLocalSongs\(\)[\s\S]*?if \(!songsCollection \|\| !navigator\.onLine\)/,
  'El catálogo local debe cargar antes de depender de Firebase.');
assert.match(html, /if \(!navigator\.onLine \|\| \(snapshot\.metadata && snapshot\.metadata\.fromCache\)\)[\s\S]*?await loadLocalSongs\(\)[\s\S]*?updateSyncStatus\(\)[\s\S]*?return;[\s\S]*?readCachedSongsForMiSet\(\)/,
  'Una instantánea offline o de caché no debe reemplazar el catálogo completo de IndexedDB; debe volver a mostrar todos los datos locales.');
assert.match(html, /await window\.CancioneroOfflineStore\.replaceSongs\(songs\)/);
assert.match(html, /await window\.CancioneroOfflineStore\.saveSongAndQueue\(localSongData, pendingOperation\)/);
assert.match(html, /await window\.CancioneroOfflineStore\.deleteSongAndQueue\(firestoreId, pendingOperation\)/);
assert.match(html, /const pendingOperation = \{ type: 'set', firestoreId, data: songData, authUid: saveAuthUid, operationId: createPendingOperationId\(\) \}/,
  'Cada guardado offline debe conservar la cuenta Google que lo originó.');
assert.match(html, /const pendingOperation = \{ type: 'delete', firestoreId, authUid: deleteAuthUid, operationId: createPendingOperationId\(\) \}/,
  'Cada eliminación pendiente debe conservar la cuenta administradora que la originó.');
assert.match(html, /const operationIndex = pendingFirestoreSyncItems\.findIndex\(item => item\.authUid === activeUid\)/,
  'La cola solo debe sincronizar operaciones creadas por la cuenta actualmente autenticada.');
assert.match(html, /if \(!operationUid \|\| operationUid !== user\.uid\)/,
  'Una operación nunca debe reasignarse a otra cuenta si cambia la sesión.');
assert.match(html, /firebaseAuth\.currentUser\.uid !== activeUid/,
  'La identidad debe revalidarse antes de cada escritura pendiente.');
assert.match(html, /if \(operationIndex < 0\) break;/,
  'Operaciones antiguas o de otra cuenta deben permanecer pendientes, no ejecutarse bajo otra identidad.');
assert.match(html, /function hasPendingOperationForOtherAccount\(firestoreId, activeUid\)/,
  'La cola debe impedir que una cuenta sobrescriba operaciones pendientes de otra cuenta sobre el mismo canto.');
assert.match(html, /const saveAuthUid = firebaseAuth\.currentUser\.uid;/,
  'El UID del guardado debe capturarse antes de cualquier espera asíncrona.');
assert.match(html, /firebaseAuth\.currentUser\.uid !== saveAuthUid/,
  'El guardado debe abortar si la cuenta cambia mientras espera el almacenamiento local.');
assert.match(html, /const operationUid = operation\.authUid;[\s\S]*?if \(!operationUid \|\| operationUid !== user\.uid\)/,
  'Una operación sin UID no debe adoptar la identidad de la sesión actual.');
assert.match(html, /const deleteAuthUid = firebaseAuth\.currentUser\.uid;[\s\S]*?firebaseAuth\.currentUser\.uid !== deleteAuthUid/,
  'La eliminación administrativa debe revalidar el UID antes de guardarse localmente.');
assert.match(html, /saveSongAndQueue\(localSongData, pendingOperation\)[\s\S]*?pendingFirestoreSyncItems\.push\(pendingOperation\)[\s\S]*?queueFirestoreSync\(pendingOperation\)/,
  'Una operación persistida debe seguir en la cola en memoria aunque cambie la sesión antes de sincronizar.');
assert.doesNotMatch(html, /localStorage\.setItem\(['"]cancionero_lab_songs['"]/,
  'No debe volver a serializar el catálogo completo en localStorage.');
assert.doesNotMatch(html, /localStorage\.setItem\(PENDING_SYNC_KEY/,
  'La cola de sincronización no debe ocupar una clave grande de localStorage.');
assertLabCacheVersion(sw);
assert.ok(sw.includes("'./projection.html'"), 'La página de proyección debe formar parte de la precarga offline.');
assert.ok(sw.includes("const ASSETS_TO_CACHE = ["),
  'El Service Worker debe declarar la lista única de recursos locales.');
assert.ok(sw.includes("'./js/catalog-assignment.js'"),
  'El módulo de asignación del catálogo debe formar parte de la precarga declarada.');
assert.ok(sw.includes("cache.addAll(ASSETS_TO_CACHE.filter"),
  'La instalación debe precargar la lista declarada y no mantener una segunda lista incompleta.');
assert.ok(html.includes("catalog-assignment.js"),
  'La prueba debe cubrir el módulo que carga la aplicación.');
assert.match(sw, /\.\/js\/offline-song-store\.js/);
assert.match(sw, /\.\/js\/backup-manager\.js/);
assert.match(html, /<script src="\.\/js\/backup-manager\.js"><\/script>/);

assert.match(store, /function createOperationId\(\)/,
  'Cada operación pendiente debe tener una identidad de versión.');
assert.match(store, /async function removePending\(firestoreId, expectedOperationId\)[\s\S]*?current\.operationId === expectedOperationId[\s\S]*?pendingStore\.delete/,
  'La limpieza debe retirar únicamente la versión que terminó de sincronizarse.');
assert.match(store, /legacyPending\.forEach\(item => \{[\s\S]*?operationId: item\.operationId \|\| createOperationId\(\)/,
  'La migración legacy debe asignar identidad a las operaciones antiguas.');
assert.match(store, /async function getAllPending\(\)[\s\S]*?operation\.operationId \? operation : \{ \.\.\.operation, operationId: createOperationId\(\) \}[\s\S]*?pendingStore\.put\(operation\)/,
  'La cola ya existente debe normalizar operaciones sin identificador.');
assert.match(html, /removePending\(operation\.firestoreId, operation\.operationId\)/,
  'La sincronización debe retirar por identidad de operación.');
assert.match(html, /item\.firestoreId !== operation\.firestoreId \|\| item\.operationId !== operation\.operationId/,
  'La cola en memoria debe conservar la versión nueva del mismo canto.');

// Prueba de comportamiento real con IndexedDB simulado: una sincronización
// antigua nunca debe retirar una edición nueva que reemplazó la misma clave.
async function verifyPendingOperationRace() {
  require('./firestore-rules/node_modules/fake-indexeddb/auto');
  global.window = global;
  global.localStorage = {
    getItem() { return null; },
    setItem() {},
    removeItem() {}
  };
  require('../js/offline-song-store.js');
  const offline = global.CancioneroOfflineStore;
  await offline.initialize();

  const backupPending = {
    type: 'set', firestoreId: 'backup-song', authUid: 'backup-user',
    operationId: 'backup-operation-1',
    data: { id: 'backup-song', title: 'Título respaldado' }
  };
  const firstMerge = await offline.mergeBackupData([
    { id: 'backup-song', firestoreId: 'backup-song', title: 'Título respaldado' }
  ], [backupPending]);
  assert.deepEqual(firstMerge, {
    addedSongs: 1, skippedSongs: 0, addedPending: 1, skippedPending: 0
  });
  const secondMerge = await offline.mergeBackupData([
    { id: 'backup-song', firestoreId: 'backup-song', title: 'Título antiguo del archivo' },
    { id: 'backup-song-2', firestoreId: 'backup-song-2', title: 'Otra canción' }
  ], [{
    ...backupPending, operationId: 'backup-operation-older',
    data: { id: 'backup-song', title: 'Operación antigua' }
  }]);
  assert.deepEqual(secondMerge, {
    addedSongs: 1, skippedSongs: 1, addedPending: 0, skippedPending: 1
  });
  const mergedSongs = await offline.getAllSongs();
  assert.equal(mergedSongs.find(item => item.id === 'backup-song').title, 'Título respaldado',
    'La restauración nunca debe sobrescribir una canción local existente.');
  const mergedPending = await offline.getAllPending();
  assert.equal(mergedPending.find(item => item.firestoreId === 'backup-song').operationId, 'backup-operation-1',
    'La restauración nunca debe reemplazar una operación pendiente local.');
  await offline.removePending('backup-song', 'backup-operation-1');

  // Restauración de varios cantos eliminados: agrega todos los ausentes,
  // conserva intacto el registro que ya existe y no duplica operaciones.
  await offline.putSong({
    id: 'restore-existing', firestoreId: 'restore-existing',
    title: 'Versión local vigente'
  });
  const multiRestore = await offline.mergeBackupData([
    { id: 'restore-existing', firestoreId: 'restore-existing', title: 'Versión antigua del respaldo' },
    { id: 'restore-missing-1', firestoreId: 'restore-missing-1', title: 'Canto recuperado 1' },
    { id: 'restore-missing-2', firestoreId: 'restore-missing-2', title: 'Canto recuperado 2' }
  ], [
    {
      type: 'set', firestoreId: 'restore-missing-1', authUid: 'same-user',
      operationId: 'restore-op-1',
      data: { id: 'restore-missing-1', title: 'Canto recuperado 1' }
    },
    {
      type: 'set', firestoreId: 'restore-missing-2', authUid: 'same-user',
      operationId: 'restore-op-2',
      data: { id: 'restore-missing-2', title: 'Canto recuperado 2' }
    }
  ]);
  assert.deepEqual(multiRestore, {
    addedSongs: 2, skippedSongs: 1, addedPending: 2, skippedPending: 0
  });
  const afterMultiRestore = await offline.getAllSongs();
  assert.equal(afterMultiRestore.find(item => item.id === 'restore-existing').title, 'Versión local vigente',
    'La restauración múltiple no debe reemplazar canciones que ya existen.');
  assert.equal(afterMultiRestore.filter(item => item.id.startsWith('restore-missing-')).length, 2,
    'Los dos cantos ausentes deben recuperarse una sola vez.');
  const pendingAfterMultiRestore = await offline.getAllPending();
  assert.equal(pendingAfterMultiRestore.filter(item => item.firestoreId.startsWith('restore-missing-')).length, 2,
    'Cada canto recuperado debe conservar una única operación pendiente.');

  // Simula que Firebase rechaza temporalmente las escrituras: no se retira
  // ninguna operación y la UI debe conservar el estado pendiente.
  const restoredOperations = [
    { firestoreId: 'restore-missing-1' },
    { firestoreId: 'restore-missing-2' }
  ];
  const stillPendingCount = Backup.countRestoredOperationsStillPending(
    restoredOperations, pendingAfterMultiRestore
  );
  assert.equal(stillPendingCount, 2,
    'Si la sincronización falla, los dos documentos restaurados siguen pendientes.');
  assert.match(Backup.getRestoreSyncStatus(stillPendingCount).message,
    /^Restauración local terminada; sincronización pendiente: 2 cambios/,
    'Un fallo de sincronización debe reportarse como pendiente, no como sincronizado.');

  await offline.removePending('restore-missing-1', 'restore-op-1');
  await offline.removePending('restore-missing-2', 'restore-op-2');
  const afterSuccessfulSync = await offline.getAllPending();
  assert.equal(Backup.countRestoredOperationsStillPending(restoredOperations, afterSuccessfulSync), 0,
    'Después de confirmar las escrituras, ya no quedan operaciones restauradas pendientes.');
  assert.equal(Backup.getRestoreSyncStatus(0).message, 'Restauración terminada y sincronizada.',
    'El mensaje de sincronización completa aparece únicamente cuando la cola quedó vacía.');


  const id = 'race-song';
  const first = {
    type: 'set', firestoreId: id, authUid: 'same-user',
    operationId: 'operation-v1',
    data: { title: 'Versión 1' }
  };
  const latest = {
    type: 'set', firestoreId: id, authUid: 'same-user',
    operationId: 'operation-v2',
    data: { title: 'Versión 2' }
  };

  await offline.saveSongAndQueue({ id, firestoreId: id, title: 'Versión 1' }, first);
  await offline.saveSongAndQueue({ id, firestoreId: id, title: 'Versión 2' }, latest);
  await offline.removePending(id, first.operationId);

  let pending = await offline.getAllPending();
  assert.equal(pending.length, 1, 'La edición nueva debe permanecer pendiente.');
  assert.equal(pending[0].operationId, latest.operationId);
  assert.equal(pending[0].data.title, 'Versión 2');

  await offline.removePending(id, latest.operationId);
  pending = await offline.getAllPending();
  assert.equal(pending.length, 0, 'La versión exacta que terminó de sincronizarse sí debe retirarse.');
}

verifyPendingOperationRace()
  .then(() => console.log('IndexedDB offline persistence, migration, and operation-race tests passed.'))
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
