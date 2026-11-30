'use strict';
const assert = require('node:assert/strict');
const Model = require('../js/chord-model.js');
const Importer = require('../js/himnoteca-importer.js');

function test(name, fn) {
  try { fn(); console.log('✓ ' + name); }
  catch (error) { console.error('✗ ' + name + '\n' + error.stack); process.exitCode = 1; }
}

test('acepta enlaces individuales HTTPS de Himnoteca e identifica colección y número', () => {
  const result = Importer.parseUrl('https://www.himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres');
  assert.equal(result.ok, true);
  assert.equal(result.collectionSlug, 'himnario-id7');
  assert.equal(result.categorySlug, 'alabanza');
  assert.equal(result.number, 3);
  assert.equal(result.itemSlug, 'corazones-siempre-alegres');
});

test('rechaza dominios externos, HTTP y rutas que no son cantos individuales', () => {
  assert.equal(Importer.parseUrl('https://example.com/himnarios/a/b/1-canto').ok, false);
  assert.equal(Importer.parseUrl('http://www.himnoteca.com/himnarios/a/b/1-canto').ok, false);
  assert.equal(Importer.parseUrl('https://www.himnoteca.com/himnarios').ok, false);
  assert.equal(Importer.parseUrl('https://www.himnoteca.com/himnarios/a/b/1-%E0%A4%A').ok, false);
});

test('convierte filas con acordes intercalados al modelo estructurado v2', () => {
  const result = Importer.buildStructuredSong({
    title: 'Canto de prueba',
    originalKey: 'D',
    sections: [{
      label: 'Verso 1',
      rows: [
        { lyric: 'Canta con gozo', chords: [{ symbol: 'D', offset: 0 }, { symbol: 'Bm', offset: 6 }] },
        { lyric: 'Sigue adelante', chords: [{ symbol: 'G', offset: 0 }, { symbol: 'A7', offset: 6 }] }
      ]
    }, {
      label: 'Coro',
      rows: [{ lyric: 'Siempre fiel', chords: [{ symbol: 'D/F#', offset: 0 }] }]
    }],
    metadata: { url: 'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto', number: 1, contributor: 'Colaborador' }
  }, Model);

  assert.equal(result.ok, true);
  assert.equal(result.song.originalKey, 'D');
  assert.equal(result.song.originalMode, 'major');
  assert.equal(result.stats.sections, 2);
  assert.equal(result.stats.rows, 3);
  assert.equal(result.stats.chords, 5);
  assert.equal(result.song.source.provider, 'himnoteca');
  assert.equal(result.song.source.contributor, 'Colaborador');
  assert.equal(Model.validateStructuredContent(result.song.structuredContent).valid, true);
  assert.match(result.song.rawText, /\[Coro\]/);
});

test('distingue tonalidad menor y conserva inversiones', () => {
  const result = Importer.buildStructuredSong({
    title: 'Canto menor',
    originalKey: 'C#m',
    sections: [{ label: 'Estrofa 1', rows: [{ lyric: 'Luz', chords: [{ symbol: 'C#m/G#', offset: 0 }] }] }]
  }, Model);
  assert.equal(result.ok, true);
  assert.equal(result.song.originalKey, 'C#');
  assert.equal(result.song.originalMode, 'minor');
  assert.ok(result.song.structuredContent);
  const chord = result.song.structuredContent.blocks[0].rows[0].chords[0];
  assert.equal(chord.root, 'C#');
  assert.equal(chord.bass, 'G#');
});

test('rechaza acordes y posiciones inválidas sin producir estructura parcial', () => {
  const badChord = Importer.buildStructuredSong({
    title: 'Inválida',
    sections: [{ label: 'Coro', rows: [{ lyric: 'Luz', chords: [{ symbol: 'H7', offset: 0 }] }] }]
  }, Model);
  assert.equal(badChord.ok, false);

  const badOffset = Importer.buildStructuredSong({
    title: 'Inválida',
    sections: [{ label: 'Coro', rows: [{ lyric: 'Luz', chords: [{ symbol: 'C', offset: 100 }] }] }]
  }, Model);
  assert.equal(badOffset.ok, false);
});

test('rechaza una importación sin secciones en vez de crear una canción vacía', () => {
  assert.equal(Importer.buildStructuredSong({ title: 'Vacía', sections: [] }, Model).ok, false);
});


function chordNode(symbol, style) {
  return {
    nodeType: 1,
    tagName: 'BUTTON',
    className: 'letraHimno__acorde',
    textContent: symbol,
    style: style || {},
    childNodes: [],
    hasAttribute() { return false; },
    getAttribute(name) { return name === 'style' && style ? Object.entries(style).map(([key, value]) => key + ': ' + value).join('; ') : null; }
  };
}

function mockHimnotecaDocument(lineNode) {
  const heading = { textContent: 'Canto de prueba' };
  return {
    body: { innerText: 'Tono D' },
    querySelector(selector) {
      return selector === 'h1' ? heading : null;
    },
    querySelectorAll(selector) {
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [];
      if (selector === 'a[href*="/himnarios/"]') return [];
      return [lineNode];
    }
  };
}

test('distribuye en secuencia los acordes de una línea instrumental y advierte que son estimados', () => {
  const line = {
    nodeType: 1,
    tagName: 'P',
    textContent: 'DDmaj7D7',
    childNodes: [chordNode('D'), chordNode('Dmaj7'), chordNode('D7')],
    hasAttribute() { return false; },
    getAttribute() { return null; },
    querySelector() { return null; },
    matches() { return false; }
  };
  const result = Importer.extractPageData(
    mockHimnotecaDocument(line),
    'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto',
    Model
  );
  assert.equal(result.ok, true);
  const chords = result.song.structuredContent.blocks[0].rows[0].chords;
  assert.deepEqual(chords.map(chord => chord.position.offset), [0, 2, 8]);
  assert.ok(chords.every(chord => chord.position.estimated === true));
  assert.equal(result.song.rawText, 'D Dmaj7 D7');
  const restored = Model.convertLegacy(result.song.rawText);
  assert.equal(restored.ok, true);
  const restoredChords = restored.structuredContent.blocks[0].rows[0].chords;
  assert.deepEqual(restoredChords.map(chord => chord.position.offset), [0, 2, 8]);
  assert.deepEqual(restoredChords.map(chord => chord.root + chord.quality), ['D', 'Dmaj7', 'D7']);
  assert.ok(result.warnings.some(warning => /Se estimaron las posiciones horizontales/i.test(warning)));
});

test('no estima posiciones cuando la línea contiene letra y conserva el offset DOM', () => {
  const line = {
    nodeType: 1,
    tagName: 'P',
    textContent: 'Venimos ante Ti',
    childNodes: [
      { nodeType: 3, nodeValue: 'Venimos ' },
      chordNode('D'),
      { nodeType: 3, nodeValue: ' Señor' }
    ],
    hasAttribute() { return false; },
    getAttribute() { return null; },
    querySelector() { return null; },
    matches() { return false; }
  };
  const result = Importer.extractPageData(
    mockHimnotecaDocument(line),
    'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto',
    Model
  );
  assert.equal(result.ok, true);
  const chord = result.song.structuredContent.blocks[0].rows[0].chords[0];
  assert.equal(chord.position.offset, 8);
  assert.equal(chord.position.estimated, undefined);
  assert.equal(result.warnings.some(warning => /posiciones horizontales/i.test(warning)), false);
});
