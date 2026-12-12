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
verify('C', 1, 'abierta');
verify('D', 1, 'abierta');
verify('G', 1, 'abierta');
verify('Dm', 1, 'abierta');
verify('G7', 1, 'abierta');
verify('Cmaj7', 1, 'abierta');
verify('Bm7', 2, 'quinta cuerda');
verify('Asus2', 1, 'abierta');
verify('Dsus4', 5, 'quinta cuerda');

const slash = ChordDiagrams.getVoicing('D/F#');
assert.equal(slash.supported, true);
assert.equal(slash.parsed.bass, 'F#');
assert.deepEqual(slash.frets, [2,-1,0,2,3,2]);
verify('G/B', 1, 'inversión B en quinta cuerda');
assert.ok(ChordDiagrams.renderSvg('C').includes('6ª'));
assert.ok(ChordDiagrams.renderSvg('C').includes('1ª'));
assert.equal(ChordDiagrams.getVoicing('Dm/F#').supported, false, 'minor slash inversions without a dedicated shape are not guessed');
assert.equal(ChordDiagrams.getVoicing('C/E').supported, false, 'unknown slash inversions must not show a guessed fingering');
const unsupported = ChordDiagrams.getVoicing('Bdim');
assert.equal(unsupported.supported, false);
assert.match(unsupported.reason, /digitación verificada/);
assert.equal(ChordDiagrams.getVoicing('H7'), null);
assert.equal(ChordDiagrams.renderSvg('H7'), '');


const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const serviceWorker = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
assert.ok(indexHtml.includes('<script src="./js/chord-diagrams.js"></script>'));
assert.ok(indexHtml.includes('id="chord-diagram-overlay"'));
assert.ok(indexHtml.includes('role="dialog" aria-modal="true" aria-labelledby="chord-diagram-title"'));
assert.ok(indexHtml.includes('function openChordDiagram(symbol)'));
assert.ok(indexHtml.includes('function closeChordDiagram()'));
assert.ok(indexHtml.includes("event.target.id==='chord-diagram-overlay'"));
assert.ok(indexHtml.includes("event.key==='Escape'"));
assert.ok(indexHtml.includes("event.key==='Tab'&&isOpen"), 'keyboard focus should stay inside the modal');
assert.ok(indexHtml.includes('window.scrollTo(0,chordDiagramPreviousScrollY)'));
assert.ok(indexHtml.includes('appendClickableChordLine(chord, line.chords, currentTransposeSteps)'));
assert.ok(indexHtml.includes('chord.dataset.chordSymbol = placement.displaySymbol'), 'structured song chords must expose the symbol for the shared diagram click handler');
assert.ok(indexHtml.includes("chord.setAttribute('role', 'button')"), 'structured song chords must be announced as buttons');
assert.ok(indexHtml.includes('chord.tabIndex = 0'), 'structured song chords must be keyboard reachable');
assert.ok(indexHtml.includes("'Ver diagrama del acorde ' + placement.displaySymbol"), 'structured song chords need an accessible action label');
assert.ok(indexHtml.includes('chord.dataset.chordSymbol=placement.displaySymbol'));
assert.ok(indexHtml.includes('chord.dataset.chordSymbol=root+suffix'));
assert.ok(indexHtml.includes('Acordes interactivos en canciones · (PRUEBAS)'));
const cacheName = serviceWorker.match(/const CACHE_NAME = ['"]([^'"]+)['"]/);
assert.ok(cacheName, 'service worker cache name should exist');
assert.ok(serviceWorker.includes("'./js/chord-diagrams.js'"), 'diagram module should be precached for offline use');
assert.ok(cacheName[1].startsWith('cancionero-lab-cache-v'), 'must use the isolated laboratory cache');
console.log('Chord diagram model and viewer integration tests passed.');
