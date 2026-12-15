const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { assertLabVersionLabel, assertLabCacheVersion } = require('./lab-version-contract');

const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

const directorRetryStart = index.indexOf('function scheduleDirectorReconnect(token)');
const directorRetryEnd = index.indexOf('function initDirectorPeer()', directorRetryStart);
assert.ok(directorRetryStart >= 0 && directorRetryEnd > directorRetryStart);
const directorRetry = index.slice(directorRetryStart, directorRetryEnd);
assert.match(directorRetry, /peer\.reconnect\(\)/);
assert.match(index, /directorPeer\.on\('disconnected'/);
assert.match(index, /closeDirectorConnectionsForReconnect\(token, directorPeer\)/);

const closeHelperStart = index.indexOf('function closeDirectorConnectionsForReconnect(token, directorPeer)');
const closeHelperEnd = index.indexOf('function initDirectorPeer()', closeHelperStart);
assert.ok(closeHelperStart >= 0 && closeHelperEnd > closeHelperStart);
const closeHelperSource = index.slice(closeHelperStart, closeHelperEnd);
const mockConnection = { closed: false, close() { this.closed = true; } };
const mockProjectionConnection = { closed: false, close() { this.closed = true; } };
const mockIpadReaderConnection = { closed: false, close() { this.closed = true; } };
let countUpdated = false;
const mockContext = {
  currentRole: 'director',
  peerSessionToken: 7,
  peer: null,
  musicianConns: [mockConnection],
  projectionConns: [mockProjectionConnection],
  ipadReaderConns: [mockIpadReaderConnection],
  lastProjectionActiveInstanceId: 'verse-instance-2',
  updateDirectorConnectionCount() { countUpdated = true; }
};
mockContext.peer = { id: 'director-peer' };
vm.runInNewContext(closeHelperSource + '\ncloseDirectorConnectionsForReconnect(7, peer);', mockContext);
assert.equal(mockConnection.closed, true, 'Al perder señalización, el Director debe cerrar canales de datos obsoletos.');
assert.equal(mockContext.musicianConns.length, 0, 'Los canales obsoletos deben retirarse para permitir nuevas conexiones.');
assert.equal(mockProjectionConnection.closed, true, 'La proyección también debe cerrar su canal obsoleto al perder señalización.');
assert.equal(mockContext.projectionConns.length, 0, 'La lista de proyección debe limpiarse para permitir su reconexión.');
assert.equal(mockIpadReaderConnection.closed, true, 'El lector iPad también debe cerrar su canal obsoleto al perder la sala.');
assert.equal(mockContext.ipadReaderConns.length, 0, 'La lista de lectores iPad debe limpiarse para permitir su reconexión.');
assert.equal(mockContext.lastProjectionActiveInstanceId, null, 'La selección de diapositiva se restablece al perder la sala.');
assert.equal(countUpdated, true, 'El contador de músicos debe actualizarse al invalidar los canales.');

const staleConnection = { closed: false, close() { this.closed = true; } };
const staleContext = {
  currentRole: 'musician',
  peerSessionToken: 7,
  peer: null,
  musicianConns: [staleConnection],
  projectionConns: [],
  lastProjectionActiveInstanceId: 'keep-instance',
  updateDirectorConnectionCount() { this.countUpdated = true; }
};
staleContext.peer = { id: 'director-peer' };
vm.runInNewContext(closeHelperSource + '\ncloseDirectorConnectionsForReconnect(7, peer);', staleContext);
assert.equal(staleConnection.closed, false, 'No debe cerrar canales si la sesión ya no pertenece al Director.');
assert.equal(staleContext.musicianConns.length, 1, 'La lista debe permanecer intacta si el rol cambió.');


const musicianRetryStart = index.indexOf('function scheduleMusicianReconnect(token)');
const musicianRetryEnd = index.indexOf('function connectMusicianDataConnection(token)', musicianRetryStart);
assert.ok(musicianRetryStart >= 0 && musicianRetryEnd > musicianRetryStart);
const musicianRetry = index.slice(musicianRetryStart, musicianRetryEnd);
assert.match(musicianRetry, /peer\.reconnect\(\)/);
assert.match(musicianRetry, /if \(peer\.disconnected\) scheduleMusicianReconnect\(token\)/);
assert.match(index, /musicianPeer\.on\('disconnected'/);

const musicianConnectStart = index.indexOf('function connectMusicianDataConnection(token)');
const musicianConnectEnd = index.indexOf('function createMusicianPeer()', musicianConnectStart);
assert.ok(musicianConnectStart >= 0 && musicianConnectEnd > musicianConnectStart);
const musicianConnect = index.slice(musicianConnectStart, musicianConnectEnd);
assert.match(musicianConnect, /peer\.connect\(musicianTargetPeerId\)/);
assert.match(musicianConnect, /if \(directorConn && directorConn\.open\) return/);
assert.match(musicianConnect, /conn\.on\('close'/);
assert.match(musicianConnect, /scheduleMusicianReconnect\(token\)/);

assert.match(index, /<option value="projection">🖥 Ser Proyección \(Pantalla\)<\/option>/);
assert.match(index, /if \(role === 'projection'\) \{[\s\S]*?window\.location\.href = 'projection\.html'/);
assert.match(index, /let projectionConns = \[\]/);
assert.match(index, /const duplicate = \[\.\.\.musicianConns, \.\.\.projectionConns, \.\.\.ipadReaderConns\]\.find\(existing => existing\.peer === conn\.peer\)/);
assert.match(index, /const incomingRole = conn\.metadata && conn\.metadata\.role/);
assert.match(index, /conn\.cancioneroRole = incomingRole === 'projection' \? 'projection' :/);
assert.match(index, /incomingRole === 'ipad-reader'/);
assert.match(index, /ipadReaderConns\.push\(conn\)/);
assert.match(index, /data\.type === 'IDENTIFY_PROJECTION'/);
assert.match(index, /blockInstanceId: block\?\.dataset\.blockInstanceId \|\| null/);
assert.match(index, /broadcastProjectionSelect\(projectionInstanceId\)/);

const projectionPage = fs.readFileSync(path.join(__dirname, '..', 'projection.html'), 'utf8');
assert.match(projectionPage, /PROJECTION_STATE/);
assert.match(projectionPage, /PROJECTION_SELECT/);
assert.match(projectionPage, /row\.textContent = line\.slice\(0, 500\)/);
assert.match(projectionPage, /metadata: \{ role: 'projection', protocolVersion: 1 \}/);
const projectionInlineScript = projectionPage.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(projectionInlineScript, 'La página de proyección debe contener su controlador de conexión.');
assert.doesNotThrow(() => new vm.Script(projectionInlineScript[1]), 'El JavaScript de proyección debe tener sintaxis válida.');
assert.doesNotMatch(projectionPage, /innerHTML/, 'La letra recibida debe insertarse como texto, no como HTML.');

const projectionStateStart = index.indexOf('function broadcastProjectionState(targetConn = null)');
const projectionStateEnd = index.indexOf('function copyRoomCode()', projectionStateStart);
assert.ok(projectionStateStart >= 0 && projectionStateEnd > projectionStateStart);
const projectionStateSource = index.slice(projectionStateStart, projectionStateEnd);
const projectionMessages = [];
const projectionContext = {
  currentRole: 'director',
  currentSong: { id: 'private-song-id' },
  lastProjectionActiveInstanceId: null,
  getSongDisplayModel() {
    return { usesNormalizedDocument: true, blocks: [{ id: 'chorus', label: 'Coro', rows: [{ lyric: 'Solo letra', chords: [{ root: 'C' }] }] }] };
  },
  getEffectiveBlockSequence() { return [{ blockId: 'chorus', instanceId: 'chorus-first' }, { blockId: 'chorus', instanceId: 'chorus-repeat' }]; },
  broadcastToProjection(message) { projectionMessages.push(message); }
};
vm.runInNewContext(projectionStateSource + '\nbroadcastProjectionState();', projectionContext);
assert.equal(projectionMessages.length, 1, 'El Director debe emitir una instantánea para proyección.');
assert.equal(projectionMessages[0].blocks.length, 2, 'Las apariciones repetidas de un bloque deben conservar instancias separadas.');
assert.equal(projectionMessages[0].blocks[0].lines[0], 'Solo letra', 'La proyección recibe la letra, no los acordes.');
assert.equal('songId' in projectionMessages[0], false, 'La instantánea no debe enviar el ID de canción ni requerir el catálogo.');
assert.equal(projectionMessages[0].activeInstanceId, 'chorus-first');

// La diapositiva final debe activarse aunque el punto guía siga dentro
// del bloque anterior cuando el Director alcanza el límite físico del documento.
const projectionAnchorStart = index.indexOf('function getProjectionReadingBlockInstanceId(container, anchor)');
const projectionAnchorEnd = index.indexOf('function broadcastReadingPosition(container, force = false)', projectionAnchorStart);
assert.ok(projectionAnchorStart >= 0 && projectionAnchorEnd > projectionAnchorStart);
const projectionAnchorSource = index.slice(projectionAnchorStart, projectionAnchorEnd);
const lastLyricLine = { closest() { return { dataset: { blockInstanceId: 'chorus-final-instance' } }; } };
const projectionAnchorContext = {
  window: { innerHeight: 400 },
  getReadingElements() { return [{}, lastLyricLine]; },
  getContainerScrollTop() { return 600; }
};
const projectionContainer = { scrollHeight: 1000, clientHeight: 400 };
const finalProjectionInstance = vm.runInNewContext(
  projectionAnchorSource + "\ngetProjectionReadingBlockInstanceId(container, { blockInstanceId: 'middle-instance' });",
  { ...projectionAnchorContext, container: projectionContainer }
);
assert.equal(finalProjectionInstance, 'chorus-final-instance',
  'Al llegar al final real del documento, la proyección debe seleccionar la última aparición de bloque.');

const readingBroadcastStart = index.indexOf('function broadcastReadingPosition(container, force = false)');
const readingBroadcastEnd = index.indexOf('function getDesiredScrollForReadingPosition', readingBroadcastStart);
assert.ok(readingBroadcastStart >= 0 && readingBroadcastEnd > readingBroadcastStart);
const readingBroadcastSource = index.slice(readingBroadcastStart, readingBroadcastEnd);
const readingMessages = [];
const readingBroadcastContext = {
  currentRole: 'director',
  isRemoteScroll: false,
  lastReadingSyncAt: Date.now(),
  SCROLL_CORRECTION_INTERVAL: 250,
  isScrolling: true,
  getReadingAnchor() { return { blockInstanceId: 'previous-instance', lineIndex: 9 }; },
  getProjectionReadingBlockInstanceId() { return 'chorus-final-instance'; },
  broadcastProjectionSelect(instanceId) { readingMessages.push({ channel: 'projection', instanceId }); },
  broadcastToMusicians(message) { readingMessages.push({ channel: 'musicians', message }); },
  Date
};
vm.runInNewContext(
  readingBroadcastSource + '\nbroadcastReadingPosition({});',
  readingBroadcastContext
);
assert.deepEqual(readingMessages, [{ channel: 'projection', instanceId: 'chorus-final-instance' }],
  'La selección final de proyección no debe perderse por el throttle de sincronización de músicos.');

assert.match(index, /MUSICIAN_INITIAL_RETRY_LIMIT = 5/);
assert.match(index, /Math\.min\(1000 \* Math\.pow\(2, Math\.min\(attempt, 5\)\), PEER_RECONNECT_MAX_DELAY\)/);
assertLabVersionLabel(index);
assertLabCacheVersion(sw);
assert.match(sw, /'\.\/projection\.html'/);

console.log('Director–Musician reconnection safeguards passed.');
// Validación CI de reconexión v1.5.9
// Revalidación CI tras corregir simulación