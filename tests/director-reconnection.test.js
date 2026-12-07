const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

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
let countUpdated = false;
const mockContext = {
  currentRole: 'director',
  peerSessionToken: 7,
  peer: null,
  musicianConns: [mockConnection],
  updateDirectorConnectionCount() { countUpdated = true; }
};
mockContext.peer = { id: 'director-peer' };
vm.runInNewContext(closeHelperSource + '\ncloseDirectorConnectionsForReconnect(7, peer);', mockContext);
assert.equal(mockConnection.closed, true, 'Al perder señalización, el Director debe cerrar canales de datos obsoletos.');
assert.equal(mockContext.musicianConns.length, 0, 'Los canales obsoletos deben retirarse para permitir nuevas conexiones.');
assert.equal(countUpdated, true, 'El contador de músicos debe actualizarse al invalidar los canales.');

const staleConnection = { closed: false, close() { this.closed = true; } };
const staleContext = {
  currentRole: 'musician',
  peerSessionToken: 7,
  peer: null,
  musicianConns: [staleConnection],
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

assert.match(index, /const duplicate = musicianConns\.find\(existing => existing\.peer === conn\.peer\)/);
assert.match(index, /MUSICIAN_INITIAL_RETRY_LIMIT = 5/);
assert.match(index, /Math\.min\(1000 \* Math\.pow\(2, Math\.min\(attempt, 5\)\), PEER_RECONNECT_MAX_DELAY\)/);
assert.match(index, /v1\.5\.9 · Recuperación bidireccional Director–Músico · \(PRUEBAS\)/);
assert.match(sw, /cancionero-lab-cache-v97/);

console.log('Director–Musician reconnection safeguards passed.');
// Validación CI de reconexión v1.5.9
// Revalidación CI tras corregir simulación