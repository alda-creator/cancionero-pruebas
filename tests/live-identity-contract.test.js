assert.match(rules, /request\\.resource\\.data\\.displayName is string/);
assert.match(html, /provider\\.providerId === 'google\\.com'/,
  'El perfil debe leerse del proveedor Google vinculado en Firebase providerData.');
assert.match(html, /googleProvider\\.displayName/);
assert.match(html, /googleProvider\\.photoURL/);
assert.doesNotMatch(html, /getIdTokenResult\\(true\\)/,
  'El perfil no debe depender de claims name/picture no garantizados en el ID token.');
assert.match(html, /provider\\.providerId === 'google\\.com'/,
  'El perfil debe leerse del proveedor Google vinculado en Firebase providerData.');
assert.match(html, /googleProvider\\.displayName/);
assert.match(html, /googleProvider\\.photoURL/);
  'El perfil no debe depender de claims name/picture no garantizados en el ID token.');
assert.match(rules, /request\\.resource\\.data\\.photoURL == null/);
'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const rules = fs.readFileSync('firestore.rules', 'utf8');

assert.match(html, /v1\.6\.3 · Perfil Google desde proveedor · \(PRUEBAS\)/);
assert.match(html, /id="musician-display-name"/);
assert.match(html, /id="musician-roster"/);
assert.match(html, /function renderMusicianRoster\(\)/);
assert.match(html, /function publishDirectorRoomPresence\(/);
assert.match(html, /function publishMusicianIdentity\(/);
assert.match(html, /function verifyMusicianIdentity\(/);
assert.match(html, /IDENTIFY_MUSICIAN/);
assert.match(html, /profile\.peerId !== conn\.peer/);
assert.match(html, /profile\.roomCode !== myRoomCode/);
assert.match(html, /cleanupMusicianPresence\(\)/);
const musicianPeerFactoryStart = html.indexOf('function createMusicianPeer()');
const musicianPeerFactoryEnd = html.indexOf('function connectToDirector()', musicianPeerFactoryStart);
assert.ok(musicianPeerFactoryStart >= 0 && musicianPeerFactoryEnd > musicianPeerFactoryStart);
const musicianPeerFactory = html.slice(musicianPeerFactoryStart, musicianPeerFactoryEnd);
assert.match(musicianPeerFactory, /cleanupMusicianPresence\(\)/,
  'Al recrear el PeerJS del músico debe retirarse la presencia asociada al ID anterior.');
assert.match(html, /cleanupDirectorRoomPresence\(/);
assert.match(html, /conn\.send\(\{ type: 'IDENTIFY_MUSICIAN', uid: user\.uid, presenceId: peer\.id, roomCode: profile\.roomCode \}\)/);
assert.doesNotMatch(html, /type: 'IDENTIFY_MUSICIAN'[^\n]*email/);
assert.doesNotMatch(rules, /email\s*:/);
assert.match(rules, /request\.resource\.data\.displayName == request\.auth\.token\.get\('name'/);
assert.match(rules, /request\.resource\.data\.photoURL == request\.auth\.token\.get\('picture'/);
assert.match(rules, /request\.auth\.uid == request\.resource\.data\.uid/);
assert.match(rules, /request\.resource\.data\.peerId == presenceId/);
assert.match(rules, /request\\.resource\\.data\\.displayName is string/);
assert.match(rules, /request\\.resource\\.data\\.photoURL == null/);
assert.match(rules, /directorOwnsRoom\(resource\.data\.roomCode\)/);

assert.match(html, /firebaseAuth\.getRedirectResult\(\)[\s\S]*?firebaseAuth\.setPersistence\(firebase\.auth\.Auth\.Persistence\.LOCAL\)[\s\S]*?ensureFirebaseAuthentication\(\)/,
  'La restauración de Firebase y la persistencia LOCAL deben completarse antes de crear una sesión anónima.');
  'La identidad Google debe obtenerse de los claims verificados del token.');
assert.match(html, /claims\.name/);
assert.match(html, /claims\.picture/);

console.log('Private musician identity contract checks passed.');
