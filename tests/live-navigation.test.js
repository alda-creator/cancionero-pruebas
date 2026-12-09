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


const wakeLockButtons = [
  'id="screen-wake-lock-btn"',
  'id="live-screen-wake-lock-btn"'
];
for (const button of wakeLockButtons) assert.ok(source.includes(button), 'Wake Lock control must exist in both reading views');
assert.match(source, /function toggleScreenWakeLock\(\)/);
assert.match(source, /navigator\.wakeLock\.request\('screen'\)/);
assert.match(source, /document\.addEventListener\('visibilitychange'/);
assert.match(source, /function disableScreenWakeLock\(\)/);
const showListStart = source.indexOf('function showList()');
const showListEnd = source.indexOf('function deleteCurrentSong()', showListStart);
assert.ok(showListStart >= 0 && showListEnd > showListStart);
assert.match(source.slice(showListStart, showListEnd), /disableScreenWakeLock\(\)/);
const editStart = source.indexOf('function editCurrentSong()');
const editEnd = source.indexOf('function deleteCurrentSong()', editStart);
assert.ok(editStart >= 0 && editEnd > editStart);
assert.match(source.slice(editStart, editEnd), /disableScreenWakeLock\(\)/);
assert.match(source, /aria-pressed="false"/);
assert.match(source, /screenWakeLockStatus = 'waiting'/);

console.log('Live navigation and optional screen wake lock contract tests passed.');
