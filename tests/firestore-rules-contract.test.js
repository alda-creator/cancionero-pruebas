'use strict';

// Contrato estructural mínimo de las reglas. No sustituye una ejecución real
// con Firebase Emulator Suite antes de publicar las reglas.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const rules = fs.readFileSync('firestore.rules', 'utf8');

assert.match(rules, /allow read: if true;/,
  'La lectura pública del catálogo debe conservarse.');
assert.match(rules, /request\.auth\.token\.role == 'collaborator'/,
  'La escritura comunitaria requiere claim de colaborador.');
assert.match(rules, /request\.resource\.data\.ownerUid == request\.auth\.uid/,
  'El propietario debe coincidir con el UID autenticado al crear.');
assert.match(rules, /resource\.data\.ownerUid == request\.auth\.uid/,
  'La edición/eliminación debe limitarse al propietario.');
assert.match(rules, /request\.resource\.data\.ownerUid == resource\.data\.ownerUid/,
  'El propietario no puede transferirse mediante una actualización.');
assert.match(rules, /function isCommunitySong\(data\)/,
  'Debe existir una barrera común para impedir escritura de canciones oficiales.');
assert.match(rules, /allow update: if isAdmin\(\) \|\|/,
  'La edición privilegiada requiere rol administrativo.');
assert.match(rules, /allow delete: if isAdmin\(\) \|\|/,
  'El borrado privilegiado requiere rol administrativo.');
assert.match(rules, /match \/\{document=\*\*\}[\s\S]*?allow read, write: if false;/,
  'Las demás colecciones deben permanecer cerradas.');

console.log('Firestore rules contract checks passed (structural only).');
