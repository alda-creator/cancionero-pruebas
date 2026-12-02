'use strict';
const assert = require('node:assert/strict');
const Model = require('../js/chord-model.js');
const Importer = require('../js/himnoteca-importer.js');

function asyncTest(name, fn) {
  Promise.resolve().then(fn)
    .then(() => console.log('✓ ' + name))
    .catch(error => { console.error('✗ ' + name + '\\n' + error.stack); process.exitCode = 1; });
}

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

test('extrae acordes intercalados desde el orden DOM sin marcarlos como estimados', () => {
  function textNode(value) {
    return { nodeType: 3, nodeValue: value };
  }
  function element(tagName, className, children, attrs) {
    const node = {
      nodeType: 1,
      tagName: tagName.toUpperCase(),
      className: className || '',
      childNodes: children || [],
      style: {},
      _attrs: attrs || {},
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name) ? this._attrs[name] : null; },
      hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name); },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && this.tagName === 'H2'; }
    };
    Object.defineProperty(node, 'textContent', {
      get() { return this.childNodes.map(child => child.nodeType === 3 ? child.nodeValue : child.textContent).join(''); }
    });
    return node;
  }
  const heading = element('h2', '', [textNode('Verso 1')]);
  const chord = element('button', 'letraHimno__acorde', [textNode('Am')]);
  const line = element('div', 'letraHimno__linea', [
    textNode('Corazones'), chord, textNode(' siempre alegres')
  ]);
  const doc = {
    body: { innerText: 'Tono C' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Canto DOM' } : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector.startsWith('h2,h3,h4,')) return [heading, line];
      if (selector.startsWith('h2,h3,h4') || selector.startsWith('h2,h3')) return [heading];
      if (selector === 'p,li,[data-line],[class*="line" i],[class*="row" i],[class*="lyric" i]') return [line];
      return [];
    }
  };
  const result = Importer.extractPageData(
    doc,
    'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto-dom',
    Model
  );
  assert.equal(result.ok, true);
  const row = result.song.structuredContent.blocks[0].rows[0];
  assert.equal(row.lyric, 'Corazones siempre alegres');
  assert.deepEqual(row.chords.map(item => item.position.offset), [9]);
  assert.equal(result.warnings.length, 0);
});

test('detecta desde el DOM una línea instrumental y marca su separación como estimada', () => {
  function node(tagName, className, children) {
    const item = {
      nodeType: 1, tagName: tagName.toUpperCase(), className: className || '',
      childNodes: children || [], style: {},
      getAttribute() { return null; }, hasAttribute() { return false; },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && this.tagName === 'H2'; }
    };
    Object.defineProperty(item, 'textContent', {
      get() { return this.childNodes.map(child => child.nodeType === 3 ? child.nodeValue : child.textContent).join(''); }
    });
    return item;
  }
  const textNode = value => ({ nodeType: 3, nodeValue: value });
  const heading = node('h2', '', [textNode('Intro')]);
  const line = node('div', 'letraHimno__linea letraHimno__linea--acordes', [
    node('button', 'letraHimno__acorde', [textNode('D')]),
    node('button', 'letraHimno__acorde', [textNode('Dmaj7')]),
    node('button', 'letraHimno__acorde', [textNode('D7')])
  ]);
  const doc = {
    body: { innerText: 'Tono D' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Intro instrumental' } : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector.startsWith('h2,h3,h4,')) return [heading, line];
      if (selector.startsWith('p,li,')) return [line];
      return [];
    }
  };
  const result = Importer.extractPageData(
    doc, 'https://www.himnoteca.com/himnarios/prueba/alabanza/2-intro', Model
  );
  assert.equal(result.ok, true);
  const chords = result.song.structuredContent.blocks[0].rows[0].chords;
  assert.deepEqual(chords.map(chord => chord.position.offset), [0, 2, 8]);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /separación horizontal/i);
});

test('estima offsets solo para líneas instrumentales y advierte la estimación', () => {
  const result = Importer.buildStructuredSong({
    title: 'Instrumental',
    sections: [{ label: 'Intro', rows: [{
      lyric: '',
      chords: [
        { symbol: 'D', offset: 0, estimatedPosition: true },
        { symbol: 'Dmaj7', offset: 0, estimatedPosition: true },
        { symbol: 'D7', offset: 0, estimatedPosition: true }
      ]
    }] }]
  }, Model);
  assert.equal(result.ok, true);
  const chords = result.song.structuredContent.blocks[0].rows[0].chords;
  assert.deepEqual(chords.map(chord => chord.position.offset), [0, 2, 8]);
  assert.equal(result.warnings.length, 1);
  assert.match(result.warnings[0], /separación horizontal.*Intro, línea 1/i);
  assert.match(result.song.rawText, /D Dmaj7 D7/);
});

test('no modifica offsets de acordes sobre líneas con letra', () => {
  const result = Importer.buildStructuredSong({
    title: 'Con letra',
    sections: [{ label: 'Verso', rows: [{
      lyric: 'Corazones siempre',
      chords: [
        { symbol: 'Am', offset: 0, estimatedPosition: true },
        { symbol: 'F', offset: 10, estimatedPosition: true }
      ]
    }] }]
  }, Model);
  assert.equal(result.ok, true);
  assert.deepEqual(
    result.song.structuredContent.blocks[0].rows[0].chords.map(chord => chord.position.offset),
    [0, 10]
  );
  assert.equal(result.warnings.length, 0);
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

test('no intenta una consulta directa cuando el Worker aún no está configurado', async () => {
  const previous = globalThis.HIMNOTECA_PROXY_URL;
  delete globalThis.HIMNOTECA_PROXY_URL;
  let called = false;
  try {
    const result = await Importer.fetchAndParse(
      'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto',
      { model: Model, fetcher: async () => { called = true; throw new Error('unexpected'); } }
    );
    assert.equal(result.ok, false);
    assert.match(result.error, /no está configurado/i);
    assert.equal(called, false);
  } finally {
    if (previous === undefined) delete globalThis.HIMNOTECA_PROXY_URL;
    else globalThis.HIMNOTECA_PROXY_URL = previous;
  }
});

test('consulta el Worker configurado y nunca hace fallback directo al navegador', async () => {
  const previous = globalThis.HIMNOTECA_PROXY_URL;
  globalThis.HIMNOTECA_PROXY_URL = 'https://worker.example.workers.dev/himnoteca';
  let requestedUrl = '';
  try {
    const result = await Importer.fetchAndParse(
      'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto',
      {
        model: Model,
        fetcher: async url => {
          requestedUrl = url;
          return { ok: true, json: async () => ({
            ok: true,
            html: '<!doctype html><html><body></body></html>',
            sourceUrl: 'https://www.himnoteca.com/himnarios/prueba/alabanza/1-canto'
          }) };
        }
      }
    );
    assert.match(requestedUrl, /^https:\/\/worker\.example\.workers\.dev\/himnoteca\?/);
    assert.match(decodeURIComponent(requestedUrl), /himnoteca\.com\/himnarios\/prueba\/alabanza\/1-canto/);
    assert.equal(result.ok, false);
    assert.match(result.error, /analizador HTML compatible/i);
  } finally {
    if (previous === undefined) delete globalThis.HIMNOTECA_PROXY_URL;
    else globalThis.HIMNOTECA_PROXY_URL = previous;
  }
});


test('ignora encabezados duplicados del índice y solo crea secciones con líneas musicales debajo', () => {
  const textNode = value => ({ nodeType: 3, nodeValue: value });
  function node(tagName, className, text) {
    const item = {
      nodeType: 1, tagName: tagName.toUpperCase(), className: className || '',
      childNodes: [textNode(text)], style: {},
      getAttribute() { return null; }, hasAttribute() { return false; },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && /^H[234]$/.test(this.tagName); }
    };
    Object.defineProperty(item, 'textContent', { get() { return this.childNodes.map(x => x.nodeValue || '').join(''); } });
    return item;
  }
  const nav1 = node('h2', '', 'Verso 1');
  const nav2 = node('h2', '', 'Verso 3');
  const verse1 = node('h2', '', 'Verso 1');
  const verse3 = node('h2', '', 'Verso 3');
  const line1 = node('div', 'letraHimno__linea', 'Primera parte');
  const line3 = node('div', 'letraHimno__linea', 'Tercera parte');
  const ordered = [nav1, nav2, verse1, line1, verse3, line3];
  const doc = {
    body: { innerText: 'Tono D' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Secciones' } : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line1, line3];
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [nav1, nav2, verse1, verse3];
      if (selector === 'h2,h3,h4,[class*="section-title" i],.letraHimno__linea') return ordered;
      return [];
    }
  };
  const result = Importer.extractPageData(doc,
    'https://www.himnoteca.com/himnarios/prueba/alabanza/8-dos-versos', Model);
  assert.equal(result.ok, true);
  assert.deepEqual(result.song.structuredContent.blocks.map(block => block.label), ['Verso 1', 'Verso 3']);
  assert.deepEqual(result.song.structuredContent.blocks.map(block => block.rows[0].lyric), ['Primera parte', 'Tercera parte']);
});

test('recupera espacios entre wrappers de palabras y ajusta el offset del acorde', () => {
  const textNode = value => ({ nodeType: 3, nodeValue: value });
  function node(tagName, className, children, attrs) {
    const item = {
      nodeType: 1, tagName: tagName.toUpperCase(), className: className || '',
      childNodes: children || [], style: {}, _attrs: attrs || {},
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name) ? this._attrs[name] : null; },
      hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name); },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && this.tagName === 'H2'; }
    };
    Object.defineProperty(item, 'textContent', { get() { return this.childNodes.map(x => x.nodeValue || x.textContent || '').join(''); } });
    return item;
  }
  const heading = node('h2', '', [textNode('Verso 1')]);
  const word = value => node('span', 'letraHimno__palabra', [textNode(value)]);
  const chord = node('button', 'letraHimno__acorde', [textNode('D')]);
  const line = node('div', 'letraHimno__linea', [
    word('Porque'), chord, word('Tú'), word('eres'), word('Rey'), word('de'), word('reyes')
  ]);
  const doc = {
    body: { innerText: 'Tono D' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Canto' } : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [heading];
      if (selector === 'h2,h3,h4,[class*="section-title" i],.letraHimno__linea') return [heading, line];
      return [];
    }
  };
  const result = Importer.extractPageData(doc,
    'https://www.himnoteca.com/himnarios/prueba/alabanza/9-espacios', Model);
  assert.equal(result.ok, true);
  const row = result.song.structuredContent.blocks[0].rows[0];
  assert.equal(row.lyric, 'Porque Tú eres Rey de reyes');
  assert.equal(row.chords[0].position.offset, 7);
});

test('ignora wrappers que solo contienen acordes al reconstruir espacios entre palabras', () => {
  const textNode = value => ({ nodeType: 3, nodeValue: value });
  function node(tagName, className, children, attrs) {
    const item = {
      nodeType: 1, tagName: tagName.toUpperCase(), className: className || '',
      childNodes: children || [], style: {}, _attrs: attrs || {},
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name) ? this._attrs[name] : null; },
      hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name); },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && this.tagName === 'H2'; }
    };
    Object.defineProperty(item, 'textContent', {
      get() { return this.childNodes.map(child => child.nodeType === 3 ? child.nodeValue : child.textContent).join(''); }
    });
    return item;
  }
  const heading = node('h2', '', [textNode('Verso 1')]);
  const word = value => node('span', 'letraHimno__palabra', [node('span', 'letraHimno__tx', [textNode(value)])]);
  const chord = symbol => node('button', 'letraHimno__acorde', [textNode(symbol)]);
  const chordOnlyWord = symbol => node('span', 'letraHimno__palabra', [chord(symbol)]);
  const line = node('div', 'letraHimno__linea', [
    word('Luz'),
    chordOnlyWord('D'),
    word('fiel'),
    chordOnlyWord('A')
  ]);
  const doc = {
    body: { innerText: 'Tono D' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Canto' } : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector === 'h2,h3,h4,[class*="section-title" i],.letraHimno__linea') return [heading, line];
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [heading];
      return [];
    }
  };
  const result = Importer.extractPageData(
    doc, 'https://www.himnoteca.com/himnarios/prueba/alabanza/10-acordes-sin-letra', Model
  );
  assert.equal(result.ok, true, result.error);
  const row = result.song.structuredContent.blocks[0].rows[0];
  assert.equal(row.lyric, 'Luz fiel');
  assert.deepEqual(row.chords.map(chord => chord.position.offset), [4, 8]);
});

test('usa un respaldo de letra sin acordes cuando el formato heredado no puede serializar acordes superpuestos', () => {
  const result = Importer.buildStructuredSong({
    title: 'Acordes cercanos',
    sections: [{ label: 'Verso 1', rows: [{
      lyric: 'Estamos juntos',
      chords: [
        { symbol: 'E', offset: 0 },
        { symbol: 'B7', offset: 0 }
      ]
    }] }]
  }, Model);
  assert.equal(result.ok, true);
  assert.equal(result.song.rawText, '[Verso 1]\nEstamos juntos');
  assert.doesNotMatch(result.song.rawText, /\\b(?:E|B7)\\b/);
  assert.equal(result.song.structuredContent.blocks[0].rows[0].chords.length, 2);
  assert.ok(result.warnings.some(warning => /respaldo de texto se generó solo con la letra/i.test(warning)));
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

test('prefiere el título de metadatos cuando el encabezado visible dice Secciones', () => {
  const textNode = value => ({ nodeType: 3, nodeValue: value });
  function element(tagName, text, attrs) {
    const node = {
      nodeType: 1, tagName: tagName.toUpperCase(), className: '',
      childNodes: [textNode(text)], style: {}, _attrs: attrs || {},
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name) ? this._attrs[name] : null; },
      hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name); },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && this.tagName === 'H2'; }
    };
    Object.defineProperty(node, 'textContent', {
      get() { return this.childNodes.map(child => child.nodeValue || child.textContent || '').join(''); }
    });
    return node;
  }
  const heading = element('h2', 'Verso 1');
  const line = element('div', 'letraHimno__linea', [textNode('Venimos ante Ti Señor')]);
  const h1 = element('h1', 'Secciones');
  const meta = element('meta', '', { content: 'Venimos ante Ti Señor | Himnoteca' });
  const doc = {
    body: { innerText: 'Tono D' },
    querySelector(selector) {
      if (selector === 'h1') return h1;
      if (selector === 'meta[property="og:title"]') return meta;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [heading];
      if (selector.startsWith('h2,h3,h4,')) return [heading, line];
      if (selector === 'p,li,[data-line],[class*="line" i],[class*="row" i],[class*="lyric" i]') return [line];
      return [];
    }
  };
  const result = Importer.extractPageData(
    doc,
    'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025/alabanza/13-venimos-ante-ti-senor',
    Model
  );
  assert.equal(result.ok, true);
  assert.equal(result.song.title, 'Venimos ante Ti Señor');
});

test('usa el título legible del slug si Himnoteca solo muestra un encabezado genérico', () => {
  const heading = { textContent: 'Secciones' };
  const line = {
    nodeType: 1, tagName: 'DIV', className: 'letraHimno__linea', childNodes: [{ nodeType: 3, nodeValue: 'Corazones siempre alegres' }],
    style: {}, getAttribute() { return null; }, hasAttribute() { return false; },
    querySelector() { return null; }, matches() { return false; }
  };
  Object.defineProperty(line, 'textContent', { get() { return 'Corazones siempre alegres'; } });
  const doc = {
    body: { innerText: 'Tono C' },
    querySelector(selector) { return selector === 'h1' ? heading : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [{ textContent: 'Verso 1', matches: () => true }];
      if (selector.startsWith('h2,h3,h4,')) return [{ textContent: 'Verso 1', matches: () => true }, line];
      if (selector === 'p,li,[data-line],[class*="line" i],[class*="row" i],[class*="lyric" i]') return [line];
      return [];
    }
  };
  const result = Importer.extractPageData(
    doc,
    'https://www.himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres',
    Model
  );
  assert.equal(result.ok, true);
  assert.equal(result.song.title, 'Corazones siempre alegres');
});


test('conserva posiciones distintas de acordes en wrappers vacíos consecutivos al final de una línea con letra', () => {
  const textNode = value => ({ nodeType: 3, nodeValue: value });
  function node(tagName, className, children, attrs) {
    const item = {
      nodeType: 1, tagName: tagName.toUpperCase(), className: className || '',
      childNodes: children || [], style: {}, _attrs: attrs || {},
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name) ? this._attrs[name] : null; },
      hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this._attrs, name); },
      querySelector() { return null; },
      matches(selector) { return selector.includes('h2') && this.tagName === 'H2'; }
    };
    Object.defineProperty(item, 'textContent', {
      get() { return this.childNodes.map(child => child.nodeType === 3 ? child.nodeValue : child.textContent).join(''); }
    });
    return item;
  }
  const heading = node('h2', '', [textNode('Verso 1')]);
  const word = value => node('span', 'letraHimno__palabra', [node('span', 'letraHimno__tx', [textNode(value)])]);
  const chordOnlyWord = symbol => node('span', 'letraHimno__palabra', [
    node('button', 'letraHimno__acorde', [textNode(symbol)], { 'data-i': '0' })
  ]);
  const line = node('div', 'letraHimno__linea', [
    word('Luz'),
    word('fiel'),
    chordOnlyWord('A'),
    chordOnlyWord('E')
  ]);
  const doc = {
    body: { innerText: 'Tono E' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Canto' } : null; },
    querySelectorAll(selector) {
      if (selector === 'a[href*="/himnarios/"]') return [];
      if (selector === '.letraHimno__linea') return [line];
      if (selector === 'h2,h3,h4,[class*="section-title" i],.letraHimno__linea') return [heading, line];
      if (selector === 'h2,h3,h4,[class*="section-title" i]') return [heading];
      return [];
    }
  };
  const result = Importer.extractPageData(
    doc, 'https://www.himnoteca.com/himnarios/prueba/alabanza/11-acordes-finales', Model
  );
  assert.equal(result.ok, true, result.error);
  const row = result.song.structuredContent.blocks[0].rows[0];
  assert.equal(row.lyric, 'Luz fiel');
  assert.deepEqual(row.chords.map(chord => chord.position.offset), [8, 10]);
});

test('reconoce únicamente los dos catálogos oficiales autorizados', () => {
  const da = Importer.parseCatalogUrl('https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025');
  assert.equal(da.ok, true);
  assert.equal(da.expectedCount, 321);
  assert.equal(da.kind, 'estribillero');
  const id7 = Importer.parseCatalogUrl('https://www.himnoteca.com/himnarios/himnario-id7');
  assert.equal(id7.ok, true);
  assert.equal(id7.expectedCount, 365);
  assert.equal(id7.kind, 'himnario');
  assert.equal(Importer.parseCatalogUrl('https://www.himnoteca.com/himnarios/dulces-alabanzas-id7').ok, false);
  assert.equal(Importer.parseCatalogUrl('http://www.himnoteca.com/himnarios/himnario-id7').ok, false);
});

test('extrae enlaces reales, conserva números y ordena el catálogo sin inventar rutas', () => {
  const anchors = [];
  for (let number = 321; number >= 1; number--) {
    anchors.push({
      getAttribute(name) {
        return name === 'href'
          ? '/himnarios/1745249736-dulces-alabanzas-2025/alabanza/' +
            (number === 1 ? '1' : '1745260000' + number) + '-canto-' + number
          : null;
      },
      textContent: number + ' Canto ' + number
    });
  }
  const documentNode = {
    body: { innerText: 'Dulces Alabanzas (2025) 321 himnos' },
    querySelector(selector) { return selector === 'h1' ? { textContent: 'Secciones' } : null; },
    querySelectorAll(selector) { return selector === 'a[href]' ? anchors : []; }
  };
  const result = Importer.extractCatalogEntries(
    documentNode, 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025'
  );
  assert.equal(result.ok, true, result.error);
  assert.equal(result.entries.length, 321);
  assert.deepEqual(result.entries.slice(0, 5).map(entry => entry.number), [1, 2, 3, 4, 5]);
  assert.equal(result.entries[1].number, 2);
  assert.ok(result.entries[1].url.includes('/17452600002-canto-2'));
  assert.deepEqual(result.entries.slice(0, 5).map(entry => entry.title),
    ['Canto 1', 'Canto 2', 'Canto 3', 'Canto 4', 'Canto 5']);
  assert.ok(result.entries[0].url.endsWith('/1-canto-1'));
});

test('acepta Himnario ID7 cuando el contador visible no está en el HTML, validando 365 enlaces y numeración', () => {
  const anchors = Array.from({ length: 365 }, (_, index) => {
    const number = index + 1;
    return {
      getAttribute(name) {
        return name === 'href'
          ? '/himnarios/himnario-id7/alabanza/' + number + '-canto-' + number
          : null;
      },
      textContent: number + ' Canto ' + number
    };
  });
  const documentNode = {
    body: { innerText: 'Himnario ID7' },
    querySelector() { return { textContent: 'Secciones' }; },
    querySelectorAll(selector) { return selector === 'a[href]' ? anchors : []; }
  };
  const result = Importer.extractCatalogEntries(
    documentNode, 'https://www.himnoteca.com/himnarios/himnario-id7'
  );
  assert.equal(result.ok, true, result.error);
  assert.equal(result.entries.length, 365);
  assert.deepEqual(result.entries.slice(0, 5).map(entry => entry.number), [1, 2, 3, 4, 5]);
  assert.equal(result.entries[364].number, 365);
});

test('rechaza catálogos con numeración no consecutiva aunque tengan el total de enlaces', () => {
  const anchors = Array.from({ length: 365 }, (_, index) => {
    const number = index < 100 ? index + 1 : index + 2;
    return {
      getAttribute() { return '/himnarios/himnario-id7/alabanza/' + number + '-canto-' + number; },
      textContent: number + ' Canto ' + number
    };
  });
  const documentNode = {
    body: { innerText: 'Himnario ID7' },
    querySelector() { return { textContent: 'Secciones' }; },
    querySelectorAll() { return anchors; }
  };
  const result = Importer.extractCatalogEntries(
    documentNode, 'https://www.himnoteca.com/himnarios/himnario-id7'
  );
  assert.equal(result.ok, false);
  assert.match(result.error, /numeración.*no es consecutiva/i);
});

test('rechaza índices incompletos y números duplicados', () => {
  const makeDoc = anchors => ({
    body: { innerText: 'Dulces Alabanzas (2025) 321 himnos' },
    querySelector() { return { textContent: 'Dulces Alabanzas (2025)' }; },
    querySelectorAll() { return anchors; }
  });
  const duplicate = Array.from({ length: 321 }, (_, index) => {
    const number = index === 320 ? 1 : index + 1;
    return {
      getAttribute() { return '/himnarios/1745249736-dulces-alabanzas-2025/alabanza/' + number + '-canto-' + number; },
      textContent: number + ' Canto ' + number
    };
  });
  assert.equal(Importer.extractCatalogEntries(
    makeDoc(duplicate), 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025'
  ).ok, false);
  assert.equal(Importer.extractCatalogEntries(
    makeDoc(duplicate.slice(0, 10)), 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025'
  ).ok, false);
});

asyncTest('consulta el índice usando el proxy y valida la URL de origen', async () => {
  const catalogUrl = 'https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025';
  const anchors = Array.from({ length: 321 }, (_, index) => {
    const number = index + 1;
    return {
      getAttribute() {
        return '/himnarios/1745249736-dulces-alabanzas-2025/alabanza/' +
          (number === 2 ? '1745260824' : String(number)) + '-canto-' + number;
      },
      textContent: number + ' Canto ' + number
    };
  });
  const parsedDocument = {
    body: { innerText: 'Dulces Alabanzas (2025) 321 himnos' },
    querySelector() { return { textContent: 'Dulces Alabanzas (2025)' }; },
    querySelectorAll() { return anchors; }
  };
  class FakeDOMParser {
    parseFromString(html, type) {
      assert.equal(html, '<html>catalog</html>');
      assert.equal(type, 'text/html');
      return parsedDocument;
    }
  }
  let requestedUrl = '';
  const result = await Importer.fetchCatalogIndex(catalogUrl, {
    proxyUrl: 'https://proxy.example/himnoteca',
    DOMParser: FakeDOMParser,
    fetcher: async url => {
      requestedUrl = String(url);
      return {
        ok: true, status: 200,
        json: async () => ({ ok: true, html: '<html>catalog</html>', sourceUrl: catalogUrl })
      };
    }
  });
  assert.equal(result.ok, true, result.error);
  assert.equal(result.entries.length, 321);
  assert.equal(new URL(requestedUrl).searchParams.get('url'), catalogUrl);
  assert.equal(result.entries[1].number, 2);
  assert.ok(result.entries[1].url.includes('/1745260824-canto-2'));
});


test('ordena los enlaces del índice por número sin alterar los números ni las URLs originales', () => {
  const anchors = Array.from({ length: 365 }, (_, index) => {
    const number = 365 - index;
    return {
      getAttribute(name) {
        return name === 'href'
          ? '/himnarios/himnario-id7/alabanza/' + number + '-canto-' + number
          : null;
      },
      textContent: number + ' Canto ' + number
    };
  });
  const documentNode = {
    body: { innerText: 'Himnario ID7' },
    querySelector() { return { textContent: 'Secciones' }; },
    querySelectorAll(selector) { return selector === 'a[href]' ? anchors : []; }
  };
  const result = Importer.extractCatalogEntries(
    documentNode, 'https://www.himnoteca.com/himnarios/himnario-id7'
  );
  assert.equal(result.ok, true, result.error);
  assert.deepEqual(result.entries.slice(0, 3).map(entry => entry.number), [1, 2, 3]);
  assert.deepEqual(result.entries.slice(0, 3).map(entry => entry.title), ['Canto 1', 'Canto 2', 'Canto 3']);
  assert.ok(result.entries[0].url.endsWith('/1-canto-1'));
  assert.equal(result.entries[364].number, 365);
});
