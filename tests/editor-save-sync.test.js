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
assert.match(html, /async function saveSong\(\)\s*\{\s*if \(saveSongInFlight\) return;/,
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

console.log('Editor save/sync safeguards: all tests passed.');
