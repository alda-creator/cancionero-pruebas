const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const index = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

assert.match(index, /directorPeer\.on\('disconnected'/);
assert.match(index, /directorPeer\.reconnect/);
assert.match(index, /musicianPeer\.on\('disconnected'/);
assert.match(index, /musicianPeer\.reconnect/);
assert.match(index, /peer\.connect\(musicianTargetPeerId\)/);
assert.match(index, /conn\.on\('close',\s*\(\)\s*=>\s*\{[\s\S]*?scheduleMusicianReconnect\(token\)/);
assert.match(index, /if \(directorConn && directorConn\.open\) return/);
assert.match(index, /const duplicate = musicianConns\.find\(existing => existing\.peer === conn\.peer && existing\.open\)/);
assert.match(index, /MUSICIAN_INITIAL_RETRY_LIMIT = 5/);
assert.match(index, /Math\.min\(1000 \* Math\.pow\(2, Math\.min\(attempt, 5\)\), PEER_RECONNECT_MAX_DELAY\)/);
assert.match(index, /v1\.5\.8 · Reconexión Director–Músico · \(PRUEBAS\)/);
assert.match(sw, /cancionero-lab-cache-v96/);

console.log('Director–Musician reconnection safeguards passed.');
