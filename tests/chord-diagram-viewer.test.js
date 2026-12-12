'use strict';
const assert = require('node:assert/strict');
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
console.log('Chord diagram model tests passed.');
