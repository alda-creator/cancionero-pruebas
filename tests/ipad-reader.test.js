'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Reader = require('../lector-ipad.js').CancioneroIpadReader;

const encoded = {
  fields: {
    title: { stringValue: 'Canción de prueba' },
    isOfficial: { booleanValue: true },
    officialCatalog: { mapValue: { fields: {
      kind: { stringValue: 'himnario' },
      number: { integerValue: '12' },
      slug: { stringValue: 'himnario-id7' }
    } } },
    structuredContent: { mapValue: { fields: {
      version: { integerValue: '2' },
      blocks: { arrayValue: { values: [
        { mapValue: { fields: {
          label: { stringValue: 'CORO' },
          rows: { arrayValue: { values: [
            { mapValue: { fields: {
              lyric: { stringValue: 'Cristo es mi Salvador' },
              chords: { arrayValue: { values: [
                { mapValue: { fields: {
                  root: { stringValue: 'G' },
                  quality: { stringValue: 'm' },
                  position: { mapValue: { fields: { offset: { integerValue: '7' } } } }
                } } }
              ] } }
            } } }
          ] } }
        } } }
      ] } }
    } } }
  }
};

assert.equal(Reader.decodeValue(encoded.fields.title), 'Canción de prueba');
const song = Reader.normalizeDocument({
  name: 'projects/demo/databases/(default)/documents/songs/official_himnario-id7_12',
  fields: encoded.fields
});
assert.equal(song.firestoreId, 'official_himnario-id7_12');
assert.equal(song.title, 'Canción de prueba');
assert.equal(song.isOfficial, true);
assert.equal(song.structuredContent.blocks[0].rows[0].chords[0].position.offset, 7);
assert.deepEqual(Reader.sortOfficialSongs([
  { title: 'Comunidad', isOfficial: false },
  { title: 'Himno 12', isOfficial: true, officialCatalog: { kind: 'himnario', number: 12, slug: 'himnario-id7' } },
  { title: 'Estribillo 2', isOfficial: true, officialCatalog: { kind: 'estribillero', number: 2, slug: 'dulces-alabanzas-2025' } },
  { title: 'Himno 1', isOfficial: true, officialCatalog: { kind: 'himnario', number: 1, slug: 'himnario-id7' } }
]).map(item => item.title), ['Estribillo 2', 'Himno 1', 'Himno 12']);
assert.equal(Reader.getCatalogMeta({ isOfficial: false, officialCatalog: { kind: 'himnario', number: 1 } }), null);
assert.equal(Reader.findSongIndexById('official_himnario-id7_12', [song]), 0);
assert.equal(Reader.findSongIndexById('unknown-song', [song]), -1);
assert.equal(Reader.openSongById('official_himnario-id7_12'), true);
assert.deepEqual(Reader.normalizeReaderSelection({
  updateTime: '2026-12-15T10:00:00Z',
  fields: {
    roomCode: { stringValue: 'AB12' },
    songId: { stringValue: 'official_himnario-id7_12' }
  }
}, 'AB12'), {
  songId: 'official_himnario-id7_12',
  version: '2026-12-15T10:00:00Z'
});
assert.equal(Reader.normalizeReaderSelection({
  updateTime: '2026-12-15T10:00:00Z',
  fields: {
    roomCode: { stringValue: 'CD34' },
    songId: { stringValue: 'official_himnario-id7_12' }
  }
}, 'AB12'), null);
assert.equal(Reader.normalizeReaderSelection({
  updateTime: '2026-12-15T10:00:00Z',
  fields: {
    roomCode: { stringValue: 'AB12' },
    songId: { stringValue: '../private-data' }
  }
}, 'AB12'), null);
const css = fs.readFileSync(require('node:path').join(__dirname, '../lector-ipad.css'), 'utf8');
const html = fs.readFileSync(require('node:path').join(__dirname, '../lector-ipad.html'), 'utf8');
assert.match(css, /\.song-content\s*\{[^}]*font-size:\s*19px/);
assert.doesNotMatch(css, /\.song-row\s*\{[^}]*font-size:\s*15px/);
assert.doesNotMatch(css, /\.song-raw\s*\{[^}]*font-size:\s*15px/);
assert.match(css, /\.connection-status\.warning/);
const readerSource = fs.readFileSync(require('node:path').join(__dirname, '../lector-ipad.js'), 'utf8');
assert.match(readerSource, /indexedDB\.open/);
assert.match(readerSource, /writeIndexedCache/);
assert.match(readerSource, /readIndexedCache/);
assert.match(readerSource, /copia offline no guardada/);
assert.match(readerSource, /auto-scroll-toggle/);
assert.match(readerSource, /setInterval/);
assert.match(readerSource, /getSavedTheme/);
assert.match(html, /id="theme-toggle"/);
assert.match(html, /id="auto-scroll-toggle"/);
assert.match(html, /id="auto-scroll-speed"/);
assert.match(html, /id="transpose-down-half"/);
assert.match(html, /id="transpose-up-half"/);
assert.match(html, /id="transpose-reset"/);
assert.match(html, /id="room-code"/);
assert.match(html, /id="room-connect"/);
assert.match(readerSource, /function pollReaderSelection/);
assert.equal(html.indexOf('peerjs.min.js'), -1);
assert.match(readerSource, /function fetchReaderSelection/);\nassert.match(readerSource, /HTTP ' \+ xhr\.status/);\nassert.match(readerSource, /error\.message : 'error de red'/);
assert.match(readerSource, /function openSongById/);
assert.match(css, /auto-scroll-controls/);
assert.match(css, /body\.theme-dark/);
assert.match(css, /transpose-controls/);

assert.match(readerSource, /function fetchReaderSelection/);
assert.match(readerSource, /setInterval/);
assert.match(readerSource, /function normalizeReaderSelection/);
const rulesSource = fs.readFileSync(require('node:path').join(__dirname, '../firestore.rules'), 'utf8');
assert.match(rulesSource, /match \/ipadReaderSelections\/{roomCode}/);
assert.match(rulesSource, /allow list: if false/);
assert.match(rulesSource, /directorOwnsRoom\(roomCode\) && validIpadReaderSelection\(roomCode\)/);


const localValues = {};
Reader.storageRoot.localStorage = {
  setItem: function (key, value) { localValues[key] = value; },
  getItem: function (key) { return Object.prototype.hasOwnProperty.call(localValues, key) ? localValues[key] : null; }
};

(async function () {
  assert.equal(Reader.saveTheme('dark'), true);
  assert.equal(Reader.getSavedTheme(), 'dark');
  assert.equal(Reader.saveTheme('light'), true);
  assert.equal(Reader.getSavedTheme(), 'light');
  assert.equal(Reader.transposeNote('C', 1), 'C#');
  assert.equal(Reader.transposeNote('Bb', 2), 'C');
  assert.equal(Reader.transposeNote('G', -2), 'F');
  assert.equal(Reader.transposeChordSymbol('Bb', 0), 'Bb');
  assert.equal(Reader.transposeChordSymbol('Am7', 2), 'Bm7');
  assert.equal(Reader.transposeChordSymbol('C/E', 2), 'D/F#');
  assert.equal(Reader.transposeChordSymbol('G6/9', -2), 'F6/9');
  assert.equal(Reader.transposeChordSymbol('Mib/Sol', 2), 'F/A');
  assert.equal(Reader.transposeRawText('G   D\nCristo es mi Salvador\nEm   C', 2), 'A   E\nCristo es mi Salvador\nF#m   D');
  assert.equal(await Reader.saveCache([song]), true);
  const cached = await Reader.readCache();
  assert.equal(cached.length, 1);
  assert.equal(cached[0].title, 'Canción de prueba');
  console.log('✓ Lector iPad: Firestore, acordes, orden, tipografía y respaldo de caché local');
})().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});