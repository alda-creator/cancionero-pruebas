'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

assert.match(html, /id="save-song-button"[^>]*onclick="saveSong\(\)"/,
  'El botón Guardar debe tener una referencia estable para bloquearse durante el guardado.');
assert.match(html, /id="save-song-status"[^>]*aria-live="polite"/,
  'El editor debe anunciar el estado del guardado.');
assert.match(html, /let saveSongInFlight = false;/,
  'Debe existir un bloqueo contra pulsaciones repetidas.');
assert.match(html, /async function saveSong\(\)\s*\{\s*if \(!requireGoogleSession\('guardar canciones'\)\) return;\s*if \(saveSongInFlight\) return;/,
  'saveSong debe rechazar invocaciones simultáneas.');
assert.match(html, /saveSongInFlight = true;[\s\S]*?saveButton\.disabled = true;[\s\S]*?await queueFirestoreSync\(/,
  'El botón debe bloquearse y esperar la sincronización.');
assert.match(html, /editingSongId = newId;[\s\S]*?await queueFirestoreSync/,
  'Un reintento debe reutilizar el mismo ID y no crear otro documento.');
assert.match(html, /readPendingFirestoreSync\(\)\.some\(item => item\.firestoreId === firestoreId\)/,
  'No debe anunciar éxito si la operación sigue pendiente.');
assert.match(html, /return syncPendingFirestoreChanges\(\);/,
  'La cola debe devolver la promesa para poder esperar la confirmación.');
assert.match(html, /finally \{[\s\S]*?saveSongInFlight = false;/,
  'El bloqueo debe liberarse incluso si ocurre un error.');

assert.match(html, /editorReturnContext = currentSong[\s\S]*?type: 'viewer', songId: currentSong\.id, origin: songViewOrigin/,
  'Editar una canción debe conservar el visor y el origen de navegación.');
assert.match(html, /function returnAfterSongSave\(\)[\s\S]*?openSong\(context\.songId, context\.origin \|\| null\)[\s\S]*?showList\(\);/,
  'Al guardar debe regresar al visor previo o al listado según el contexto.');
assert.match(html, /if \(stillPending\)[\s\S]*?returnAfterSongSave\(\);[\s\S]*?return;/,
  'Un guardado local pendiente debe cerrar el editor sin alerta y conservar la cola.');
assert.match(html, /v1\.5\.9 · Recuperación bidireccional Director–Músico · \(PRUEBAS\)/,
  'La versión de laboratorio debe identificar la mejora de reconexión.');

console.log('Editor save/sync safeguards: all tests passed.');
