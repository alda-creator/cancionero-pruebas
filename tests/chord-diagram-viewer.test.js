'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ChordDiagrams = require('../js/chord-diagrams');

function verify(symbol, expectedBaseFret, expectedPosition) {
  const result = ChordDiagrams.getVoicing(symbol);
  assert.ok(result, symbol + ' should parse');
  assert.equal(result.supported, true, symbol + ' should have a verified voicing');
  assert.equal(result.baseFret, expectedBaseFret, symbol + ' base fret');
  assert.equal(result.position, expectedPosition, symbol + ' position');
  assert.equal(result.frets.length, 6);
  assert.equal(result.fingers.length, 6);
  assert.ok(ChordDiagrams.renderSvg(symbol).includes('<svg'));
  return result;
}

const eMajor = verify('E', 1, 'abierta');
assert.deepEqual(eMajor.frets, [0,2,2,1,0,0]);
verify('A', 1, 'abierta');
verify('Am', 1, 'abierta');
verify('Em', 1, 'abierta');
verify('F', 1, 'sexta cuerda');
verify('C', 3, 'quinta cuerda');
verify('Dm', 5, 'quinta cuerda');
verify('G7', 3, 'sexta cuerda');
verify('Cmaj7', 3, 'quinta cuerda');
verify('Bm7', 2, 'quinta cuerda');
verify('Asus2', 1, 'abierta');
verify('Dsus4', 5, 'quinta cuerda');

const slash = ChordDiagrams.getVoicing('D/F#');
assert.equal(slash.supported, true);
assert.equal(slash.parsed.bass, 'F#');
const unsupported = ChordDiagrams.getVoicing('Bdim');
assert.equal(unsupported.supported, false);
assert.match(unsupported.reason, /digitación verificada/);
assert.equal(ChordDiagrams.getVoicing('H7'), null);
assert.equal(ChordDiagrams.renderSvg('H7'), '');

const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
assert.match(indexHtml, /<script src="\\.\/js\/chord-diagrams\\.js"><\\/script>/);
assert.match(indexHtml, /id="chord-diagram-overlay"/);
assert.match(indexHtml, /role="dialog" aria-modal="true" aria-labelledby="chord-diagram-title"/);
assert.match(indexHtml, /function openChordDiagram\\(symbol\\)/);
assert.match(indexHtml, /function closeChordDiagram\\(\\)/);
assert.match(indexHtml, /event\\.target\\.id==='chord-diagram-overlay'/);
assert.match(indexHtml, /event\\.key==='Escape'/);
assert.match(indexHtml, /window\\.scrollTo\\(0,chordDiagramPreviousScrollY\\)/);
assert.match(indexHtml, /appendClickableChordLine\\(chord, line\\.chords, currentTransposeSteps\\)/);
assert.match(indexHtml, /chord\\.dataset\\.chordSymbol=placement\\.displaySymbol/);
assert.match(indexHtml, /chord\\.dataset\\.chordSymbol=root\\+suffix/);
assert.match(indexHtml, /v\\d+\\.\\d+\\.\\d+ · Diccionario visual de acordes · \\(PRUEBAS\\)/);
const cacheName = serviceWorker.match(/const CACHE_NAME = ['"]([^'"]+)['"]/);
assert.ok(cacheName, 'service worker cache name should exist');
assert.ok(serviceWorker.includes("'./js/chord-diagrams.js'"), 'diagram module should be precached for offline use');
assert.ok(cacheName[1].startsWith('cancionero-lab-cache-v'), 'must use the isolated laboratory cache');
console.log('Chord diagram model and viewer integration tests passed.');

