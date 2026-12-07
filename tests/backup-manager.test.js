'use strict';
const assert = require('node:assert/strict');
const Backup = require('../js/backup-manager.js');

const projectId = 'demo-cancionero';
const song = { id: 'community-1', firestoreId: 'community-1', title: 'Canto comunitario', rawText: 'Letra' };
const pending = {
  type: 'set',
  firestoreId: 'community-2',
  authUid: 'google-uid-1',
  operationId: 'op-1',
  data: { id: 'community-2', title: 'Canto pendiente', rawText: 'Letra' }
};
const settings = {
  cancionero_lab_song_set: '["community-1"]',
  cancionero_lab_notation: 'latino',
  ignored: 'no debe exportarse'
};

const created = Backup.createBackup({ projectId, songs: [song], pending: [pending], settings });
const parsed = Backup.parseBackup(created.json, projectId);
assert.equal(parsed.songs.length, 1);
assert.equal(parsed.pending[0].authUid, 'google-uid-1');
assert.equal(parsed.settings.cancionero_lab_notation, 'latino');
assert.equal(Object.prototype.hasOwnProperty.call(parsed.settings, 'ignored'), false);
assert.match(created.filename, /^cancionero-respaldo-\d{4}-\d{2}-\d{2}\.json$/);

assert.throws(() => Backup.parseBackup(created.json, 'otro-proyecto'), /otro proyecto/);
assert.throws(() => Backup.parseBackup('{mal json', projectId), /JSON válido/);
assert.throws(() => Backup.parseBackup(' '.repeat(Backup.maxBytes + 1), projectId), /20 MB/);

const duplicate = JSON.parse(created.json);
duplicate.songs.push({ ...song });
assert.throws(() => Backup.parseBackup(JSON.stringify(duplicate), projectId), /duplicadas/);

const invalidSettings = JSON.parse(created.json);
invalidSettings.settings.cancionero_lab_song_set = '{invalid';
assert.throws(() => Backup.parseBackup(JSON.stringify(invalidSettings), projectId), /JSON válido/);

const missingIdentity = JSON.parse(created.json);
missingIdentity.pending[0].authUid = '';
assert.throws(() => Backup.parseBackup(JSON.stringify(missingIdentity), projectId), /identidad original/);

const prototypePayload = JSON.parse(created.json);
prototypePayload.songs[0].extra = JSON.parse('{"__proto__":{"polluted":true}}');
assert.throws(() => Backup.parseBackup(JSON.stringify(prototypePayload), projectId), /propiedad no permitida/);

assert.equal(Backup.isOfficialSong({ id: 'official_himnario-id7_1', title: 'Oficial' }), true);
assert.equal(Backup.isOfficialSong({ id: 'community-1', isOfficial: true }), true);
assert.equal(Backup.isOfficialSong({ id: 'community-1', officialCatalog: { number: 1 } }), true);
assert.equal(Backup.isOfficialSong(song), false);

assert.equal(Backup.pendingBelongsToSession(pending, 'google-uid-1', false), true);
assert.equal(Backup.pendingBelongsToSession(pending, 'another-user', false), false);
assert.equal(Backup.pendingBelongsToSession({
  ...pending, firestoreId: 'official_himnario-id7_2',
  data: { id: 'official_himnario-id7_2', title: 'Oficial', isOfficial: true }
}, 'google-uid-1', true), false);
assert.equal(Backup.pendingBelongsToSession({
  ...pending, type: 'delete'
}, 'google-uid-1', false), false);
assert.equal(Backup.pendingBelongsToSession({
  ...pending, type: 'delete'
}, 'google-uid-1', true), true);

console.log('Backup format, project isolation, validation, and restore permission tests passed.');
