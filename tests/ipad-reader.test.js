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
const css = fs.readFileSync(require('node:path').join(__dirname, '../lector-ipad.css'), 'utf8');
assert.match(css, /\.song-content\s*\{[^}]*font-size:\s*19px/);
assert.doesNotMatch(css, /\.song-row\s*\{[^}]*font-size:\s*15px/);
assert.doesNotMatch(css, /\.song-raw\s*\{[^}]*font-size:\s*15px/);
console.log('✓ Lector iPad: decodificación Firestore, estructura de acordes, orden oficial y controles tipográficos');