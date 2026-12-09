const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

const navigateStart = source.indexOf('function navigateSetlist(direction)');
const navigateEnd = source.indexOf('function openEditor()', navigateStart);
assert.ok(navigateStart >= 0 && navigateEnd > navigateStart);
const navigate = source.slice(navigateStart, navigateEnd);
assert.match(navigate, /buildBlocksHTML\(document\.getElementById\('live-body'\)\);[\s\S]{0,260}liveScreen\.scrollTop\s*=\s*0;/);

const liveStart = source.indexOf('function openLiveView()');
const liveEnd = source.indexOf('function closeLiveView()', liveStart);
assert.ok(liveStart >= 0 && liveEnd > liveStart);
const live = source.slice(liveStart, liveEnd);
assert.match(live, /buildBlocksHTML\(liveBody\);[\s\S]{0,260}liveScreen\.style\.display\s*=\s*'flex';[\s\S]{0,260}liveScreen\.scrollTop\s*=\s*0;/);


assert.ok(!source.includes('screen-wake-lock-btn'), 'Los botones manuales de Wake Lock deben desaparecer.');
assert.ok(!source.includes('live-screen-wake-lock-btn'), 'El botón manual de En Vivo debe desaparecer.');
assert.doesNotMatch(source, /function toggleScreenWakeLock\\(\\)/);
assert.match(source, /function enableAutomaticScreenWakeLock\\(\\)/);
assert.match(source, /navigator\\.wakeLock\\.request\\('screen'\\)/);
assert.match(source, /document\\.addEventListener\\('visibilitychange'/);
assert.match(source, /document\\.addEventListener\\('pointerdown'/);
assert.match(source, /function disableScreenWakeLock\\(\\)/);
const showListStart = source.indexOf('function showList()');
const showListEnd = source.indexOf('function deleteCurrentSong()', showListStart);
assert.ok(showListStart >= 0 && showListEnd > showListStart);
assert.match(source.slice(showListStart, showListEnd), /disableScreenWakeLock\\(\\)/);
const editStart = source.indexOf('function editCurrentSong()');
const editEnd = source.indexOf('function deleteCurrentSong()', editStart);
assert.ok(editStart >= 0 && editEnd > editStart);
assert.match(source.slice(editStart, editEnd), /disableScreenWakeLock\\(\\)/);

console.log('Live navigation and automatic screen wake lock contract tests passed.');
