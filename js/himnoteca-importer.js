(function (root, factory) {
  const api = factory(root && root.ChordModel ? root.ChordModel : null);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.HimnotecaImporter = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (defaultModel) {
  'use strict';

  const ALLOWED_HOSTS = new Set(['himnoteca.com', 'www.himnoteca.com']);
  // Himnoteca publica las líneas musicales con esta clase. No usar p/li globales:
  // esos selectores también capturan navegación, menús y metadatos de la página.
  const LINE_SELECTOR = '.letraHimno__linea';
  const HEADING_SELECTOR = 'h2,h3,h4,[class*="section-title" i]';
  const TERMINAL_HEADINGS = /^(videos?|categor[ií]as|cr[eé]ditos|m[aá]s de|himnoteca|explorar|legal|redes sociales)$/i;

  function slugify(value) {
    return String(value || 'canto').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'canto';
  }

  function parseUrl(value) {
    let url;
    try { url = new URL(String(value || '').trim()); }
    catch (_) { return { ok: false, error: 'El enlace no es una URL válida.' }; }

    if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname.toLowerCase())) {
      return { ok: false, error: 'Por seguridad, solo se aceptan enlaces HTTPS de himnoteca.com.' };
    }

    let parts;
    try { parts = url.pathname.split('/').filter(Boolean).map(part => decodeURIComponent(part)); }
    catch (_) { return { ok: false, error: 'El enlace contiene una codificación de ruta no válida.' }; }
    if (parts.length < 4 || parts[0] !== 'himnarios') {
      return { ok: false, error: 'El enlace no corresponde a una página individual de un himnario de Himnoteca.' };
    }

    const itemMatch = parts[3].match(/^(\d+)-(.+)$/);
    if (!itemMatch) return { ok: false, error: 'No se pudo identificar el número y título del canto en el enlace.' };

    return {
      ok: true,
      url: url.href,
      collectionSlug: parts[1],
      categorySlug: parts[2],
      number: Number(itemMatch[1]),
      itemSlug: itemMatch[2]
    };
  }

  function sectionLabel(value) {
    const label = String(value || '').replace(/^#+\s*/, '').trim();
    if (!label || label.length > 50) return null;
    if (/^(intro|introducci[oó]n|preludio|interludio|instrumental|outro|coda|final|tag)$/i.test(label)) return label;
    if (/^(verso|verse|estrofa|coro|chorus|estribillo|puente|bridge|pre[- ]?coro|pre[- ]?chorus)(\s+\d+)?$/i.test(label)) return label;
    return null;
  }

  function parseKey(value) {
    const match = String(value || '').trim().match(/^([A-G](?:#|b)?)(m|min|minor)?$/i);
    if (!match) return null;
    return { key: match[1], mode: match[2] ? 'minor' : 'major' };
  }

  function buildStructuredSong(input, model) {
    const chordModel = model || defaultModel;
    if (!chordModel || typeof chordModel.parseChordSymbol !== 'function' ||
        typeof chordModel.validateStructuredContent !== 'function') {
      return { ok: false, error: 'El modelo musical de Cancionero no está disponible.' };
    }
    if (!input || !Array.isArray(input.sections) || !input.sections.length) {
      return { ok: false, error: 'No se encontraron secciones musicales para importar.' };
    }

    const usedIds = new Set();
    const makeId = base => {
      let id = slugify(base);
      let suffix = 2;
      const original = id;
      while (usedIds.has(id)) id = original + '-' + suffix++;
      usedIds.add(id);
      return id;
    };

    const blocks = [];
    let chordCount = 0;
    let rowCount = 0;
    const warnings = Array.isArray(input.warnings) ? input.warnings.slice() : [];
    for (let bi = 0; bi < input.sections.length; bi++) {
      const section = input.sections[bi] || {};
      const label = String(section.label || ('ESTROFA ' + (bi + 1))).trim();
      if (!label) return { ok: false, error: 'Se encontró una sección sin nombre.' };
      const rows = [];
      for (let ri = 0; ri < (section.rows || []).length; ri++) {
        const sourceRow = section.rows[ri] || {};
        const lyric = String(sourceRow.lyric || '');
        const chords = [];
        const sourceChords = sourceRow.chords || [];
        const instrumentalEstimate = lyric.length === 0 &&
          sourceChords.length > 1 &&
          sourceChords.every(chord => chord && chord.estimatedPosition === true);
        let instrumentalCursor = 0;
        let usedEstimatedInstrumentalPositions = false;
        for (let ci = 0; ci < sourceChords.length; ci++) {
          const sourceChord = sourceChords[ci] || {};
          const parsed = chordModel.parseChordSymbol(sourceChord.symbol || '');
          if (!parsed) {
            return { ok: false, error: 'Acorde no reconocido en ' + label + ', línea ' + (ri + 1) + ': ' + String(sourceChord.symbol || '(vacío)') };
          }
          const displayName = parsed.root + parsed.quality + (parsed.bass ? '/' + parsed.bass : '');
          const suppliedOffset = Number(sourceChord.offset);
          const offset = instrumentalEstimate ? instrumentalCursor : suppliedOffset;
          if (!Number.isInteger(offset) || offset < 0 ||
              (!instrumentalEstimate && offset > Array.from(lyric).length + 20)) {
            return { ok: false, error: 'Posición de acorde no válida en ' + label + ', línea ' + (ri + 1) + '.' };
          }
          if (instrumentalEstimate) {
            instrumentalCursor = offset + Array.from(displayName).length + 1;
            usedEstimatedInstrumentalPositions = true;
          }
          chords.push({
            id: makeId('chord-' + (bi + 1) + '-' + (ri + 1) + '-' + (ci + 1)),
            root: parsed.root,
            quality: parsed.quality,
            bass: parsed.bass,
            position: {
              offset,
              affinity: sourceChord.affinity === 'after' ? 'after' : 'before'
            }
          });
          chordCount++;
        }
        if (usedEstimatedInstrumentalPositions) {
          warnings.push('Se estimó la separación horizontal de los acordes en ' + label + ', línea ' + (ri + 1) + '; revisa visualmente esa línea.');
        }
        rows.push({
          id: makeId('row-' + (bi + 1) + '-' + (ri + 1)),
          lyric,
          chords
        });
        rowCount++;
      }
      if (rows.length) {
        blocks.push({ id: makeId('block-' + (bi + 1) + '-' + label), label, rows });
      }
    }

    if (!blocks.length) return { ok: false, error: 'No se encontraron líneas musicales importables.' };

    const structuredContent = { version: 2, blocks };
    const validation = chordModel.validateStructuredContent(structuredContent);
    if (!validation.valid) {
      return { ok: false, error: 'La estructura resultante no pasó la validación musical.', warnings: validation.errors };
    }

    const serialized = typeof chordModel.serializeLegacy === 'function'
      ? chordModel.serializeLegacy(structuredContent)
      : { ok: false, warnings: ['El formato heredado no está disponible.'] };
    // Algunos acordes pueden quedar tan próximos que el formato heredado no
    // puede representarlos sin superposición. La estructura v2 sigue siendo
    // válida: usamos un respaldo de letra sin acordes y conservamos los acordes
    // únicamente en structuredContent, sin alterar sus posiciones.
    const plainTextBackup = serialized.ok ? serialized.rawText : buildPlainTextBackup(structuredContent);
    if (!serialized.ok && plainTextBackup) {
      warnings.push('El respaldo de texto se generó solo con la letra porque el formato heredado no puede representar todos los acordes sin superposición. Los acordes originales se conservaron en la estructura musical.');
    }
    const key = parseKey(input.originalKey);
    const metadata = input.metadata || {};
    return {
      ok: true,
      song: {
        title: String(input.title || '').trim(),
        originalKey: key ? key.key : 'C',
        originalMode: key ? key.mode : 'major',
        rawText: plainTextBackup,
        structuredContent,
        source: {
          provider: 'himnoteca',
          url: String(metadata.url || ''),
          collectionSlug: String(metadata.collectionSlug || ''),
          collectionTitle: String(metadata.collectionTitle || ''),
          categorySlug: String(metadata.categorySlug || ''),
          number: Number(metadata.number) || null,
          contributor: String(metadata.contributor || ''),
          importedAt: null
        }
      },
      stats: { sections: blocks.length, rows: rowCount, chords: chordCount },
      warnings
    };
  }

  function isChordElement(element, model) {
    if (!element || element.nodeType !== 1) return false;
    const attrs = ['data-chord', 'data-acorde', 'data-symbol'];
    let symbol = '';
    for (const attr of attrs) {
      if (element.hasAttribute(attr)) { symbol = element.getAttribute(attr); break; }
    }
    if (!symbol) {
      const className = typeof element.className === 'string' ? element.className : '';
      const hasChordClass = /chord|acorde/i.test(className);
      if (!hasChordClass) return false;
      symbol = element.getAttribute('aria-label') || element.getAttribute('title') || element.textContent || '';
    }
    return !!(model && model.parseChordSymbol(String(symbol).trim()));
  }

  function chordSymbolFromElement(element) {
    return element.getAttribute('data-chord') ||
      element.getAttribute('data-acorde') ||
      element.getAttribute('data-symbol') ||
      element.getAttribute('aria-label') ||
      element.getAttribute('title') ||
      element.textContent || '';
  }

  function hasLyricText(node, model) {
    let found = false;
    function inspect(current) {
      if (found || !current) return;
      if (current.nodeType === 3) {
        if (String(current.nodeValue || '').trim()) found = true;
        return;
      }
      if (current.nodeType !== 1 || isChordElement(current, model)) return;
      Array.from(current.childNodes || []).forEach(inspect);
    }
    inspect(node);
    return found;
  }

  function extractRow(element, model) {
    let lyric = '';
    const chords = [];
    const wordBoundaries = [];
    const wordEntries = [];
    const wordEntryByNode = new Map();
    let lastWord = null;

    function visit(node, activeWord) {
      if (node.nodeType === 3) {
        lyric += node.nodeValue || '';
        return;
      }
      if (node.nodeType !== 1) return;
      const className = typeof node.className === 'string' ? node.className : '';
      const isWordWrapper = /(?:^|\s)letraHimno__palabra(?:\s|$)/.test(className);
      const word = isWordWrapper ? node : activeWord;
      if (isWordWrapper && !wordEntryByNode.has(node)) {
        const entry = {
          index: wordEntries.length,
          hasLyricText: hasLyricText(node, model)
        };
        wordEntries.push(entry);
        wordEntryByNode.set(node, entry);
      }

      if (isChordElement(node, model)) {
        const symbol = String(chordSymbolFromElement(node)).trim();
        const dataOffset = node.getAttribute('data-offset') || node.getAttribute('data-position');
        const left = (node.style && node.style.left) || node.getAttribute('style') || '';
        const leftMatch = String(left).match(/left\s*:\s*(-?\d+(?:\.\d+)?)ch/i);
        const hasDataOffset = dataOffset !== null && dataOffset !== '' && Number.isFinite(Number(dataOffset));
        const hasLeftOffset = !!leftMatch;
        const rawOffset = hasDataOffset
          ? Number(dataOffset)
          : hasLeftOffset ? Math.round(Number(leftMatch[1])) : Array.from(lyric).length;
        const rawDataI = node.getAttribute('data-i');
        const hasDataI = rawDataI !== null && rawDataI !== '' &&
          Number.isInteger(Number(rawDataI)) && Number(rawDataI) >= 0;
        const wordEntry = word ? wordEntryByNode.get(word) : null;
        chords.push({
          symbol,
          rawOffset,
          wordIndex: wordEntry ? wordEntry.index : -1,
          wordHasLyricText: wordEntry ? wordEntry.hasLyricText : false,
          dataI: hasDataI ? Number(rawDataI) : 0,
          affinity: 'before',
          hasExplicitPosition: hasDataOffset || hasLeftOffset
        });
        return;
      }
      if (node.tagName === 'BR') {
        lyric += '\n';
        return;
      }

      // Algunos wrappers solo agrupan acordes y no contienen letra.
      // No deben crear límites de palabra ni espacios al final del renglón.
      if (word && word !== lastWord && hasLyricText(word, model)) {
        if (lastWord && lyric && !/\s$/.test(lyric)) {
          // Himnoteca separa visualmente algunas palabras mediante wrappers/CSS,
          // sin incluir un espacio en el nodo de texto. Recuperamos ese límite.
          wordBoundaries.push(Array.from(lyric).length);
        }
        lastWord = word;
      }
      const nextActiveWord = word || activeWord;
      Array.from(node.childNodes || []).forEach(child => visit(child, nextActiveWord));
    }

    visit(element, null);
    const rawChars = Array.from(lyric.replace(/\u00a0/g, ' '));
    const boundaries = Array.from(new Set(wordBoundaries)).sort((a, b) => a - b);
    const cleanChars = [];
    let boundaryIndex = 0;
    for (let i = 0; i <= rawChars.length; i++) {
      while (boundaryIndex < boundaries.length && boundaries[boundaryIndex] === i) {
        if (cleanChars.length && !/\s/.test(cleanChars[cleanChars.length - 1])) cleanChars.push(' ');
        boundaryIndex++;
      }
      if (i < rawChars.length) cleanChars.push(rawChars[i]);
    }
    const cleanLyric = cleanChars.join('');
    const lastLyricWordIndex = wordEntries.reduce(
      (last, entry) => entry.hasLyricText ? entry.index : last, -1
    );
    const adjustedChords = chords.map(chord => {
      const insertedBefore = boundaries.filter(position => position <= chord.rawOffset).length;
      let offset = chord.rawOffset + insertedBefore;
      // Himnoteca puede colocar varios acordes finales en wrappers vacíos
      // consecutivos. El primero conserva el final de la letra; cada wrapper
      // vacío posterior añade dos columnas visuales (aprox. un espacio entre
      // botones en la fuente). Así no desplazamos canciones que solo tienen
      // un acorde final y evitamos empalmar el segundo y siguientes.
      if (chord.wordIndex > lastLyricWordIndex && !chord.wordHasLyricText && lastLyricWordIndex >= 0) {
        offset += Math.max(0, chord.wordIndex - lastLyricWordIndex - 1) * 2 + chord.dataI;
      }
      return {
        symbol: chord.symbol,
        offset,
        affinity: chord.affinity,
        hasExplicitPosition: chord.hasExplicitPosition,
        estimatedPosition: false
      };
    });
    const estimateChordOnlySpacing = !cleanLyric.trim() &&
      adjustedChords.length > 1 &&
      adjustedChords.every(chord => !chord.hasExplicitPosition);
    return {
      lyric: cleanLyric,
      chords: adjustedChords.map(chord => ({
        symbol: chord.symbol,
        offset: chord.offset,
        affinity: chord.affinity,
        estimatedPosition: estimateChordOnlySpacing
      }))
    };
  }
  function buildPlainTextBackup(structuredContent) {
    if (!structuredContent || !Array.isArray(structuredContent.blocks)) return '';
    const output = [];
    structuredContent.blocks.forEach((block, index) => {
      if (index > 0 || block.label !== 'ESTROFA 1') output.push('[' + block.label + ']');
      (block.rows || []).forEach(row => output.push(String(row.lyric || '')));
    });
    return output.join('\n').trim();
  }

  function extractPageData(documentNode, sourceUrl, model) {
    const chordModel = model || defaultModel;
    if (!documentNode || !documentNode.querySelector || !chordModel) {
      return { ok: false, error: 'No fue posible analizar el documento de Himnoteca.' };
    }
    const urlInfo = parseUrl(sourceUrl);
    if (!urlInfo.ok) return urlInfo;

    const bodyText = documentNode.body ? documentNode.body.innerText || documentNode.body.textContent || '' : '';
    const titleNode = documentNode.querySelector('h1');
    const headingTitle = titleNode ? titleNode.textContent.trim() : '';
    const readMeta = selector => {
      const node = documentNode.querySelector(selector);
      return node ? String(node.getAttribute('content') || node.textContent || '').trim() : '';
    };
    const cleanPageTitle = value => String(value || '')
      .replace(/\s*[|–—·]\s*(?:himnoteca.*)$/i, '')
      .replace(/\s*[-–—]\s*Himnoteca\s*$/i, '').trim();
    const metadataTitle = cleanPageTitle(
      readMeta('meta[property="og:title"]') ||
      readMeta('meta[name="twitter:title"]') ||
      (documentNode.querySelector('title') && documentNode.querySelector('title').textContent)
    );
    const unusableHeading = /^(secciones|letra|acordes|himnoteca|inicio)$/i.test(headingTitle);
    const slugWords = urlInfo.itemSlug.replace(/[-_]+/g, ' ').toLocaleLowerCase('es');
    const slugTitle = slugWords.charAt(0).toLocaleUpperCase('es') + slugWords.slice(1);
    const title = (metadataTitle && !/^(secciones|letra|acordes)$/i.test(metadataTitle)
      ? metadataTitle
      : (!unusableHeading && headingTitle ? headingTitle : slugTitle));
    if (!title) return { ok: false, error: 'No fue posible identificar el título de la canción desde la página ni desde su enlace.' };

    const keyMatch = bodyText.match(/Tono\s*[:：]?\s*([A-G](?:#|b)?(?:m|min|minor)?)/i);
    const originalKey = keyMatch ? keyMatch[1] : 'C';
    const textLines = bodyText.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    let contributor = '';
    const contributorIndex = textLines.findIndex(line => /^Enviado por$/i.test(line));
    if (contributorIndex >= 0) contributor = textLines[contributorIndex + 1] || '';

    const collectionLink = Array.from(documentNode.querySelectorAll('a[href*="/himnarios/"]'))
      .find(anchor => anchor.textContent.trim() && anchor.textContent.trim() !== title);
    const collectionTitle = collectionLink ? collectionLink.textContent.trim() : '';

    const sections = [];
    const candidates = Array.from(documentNode.querySelectorAll(LINE_SELECTOR)).filter(node =>
      node.textContent && node.textContent.trim() && !node.querySelector(LINE_SELECTOR)
    );
    if (!candidates.length) {
      return { ok: false, error: 'No se detectaron las líneas musicales de Himnoteca (.letraHimno__linea). No se analizarán párrafos ni elementos de navegación como si fueran letra.' };
    }

    // Un mismo nombre de sección puede aparecer en el índice de navegación y
    // en la letra. Solo aceptamos encabezados a los que siguen líneas musicales
    // antes del siguiente encabezado reconocido.
    const ordered = Array.from(documentNode.querySelectorAll(
      'h2,h3,h4,[class*="section-title" i],' + LINE_SELECTOR
    ));
    const candidateSet = new Set(candidates);
    const headingEntries = ordered
      .filter(node => node.matches && node.matches(HEADING_SELECTOR))
      .map(node => ({ node, label: sectionLabel(node.textContent) }))
      .filter(item => item.label);
    const headingNodes = new Map();
    headingEntries.forEach((item, index) => {
      const position = ordered.indexOf(item.node);
      const nextHeadingPosition = index + 1 < headingEntries.length
        ? ordered.indexOf(headingEntries[index + 1].node)
        : ordered.length;
      const hasFollowingMusicalRows = ordered
        .slice(position + 1, nextHeadingPosition)
        .some(node => candidateSet.has(node));
      if (hasFollowingMusicalRows) headingNodes.set(item.node, item.label);
    });

    let activeSection = null;
    let sawSectionHeading = false;
    for (const node of ordered) {
      if (headingNodes.has(node)) {
        activeSection = { label: headingNodes.get(node), rows: [] };
        sections.push(activeSection);
        sawSectionHeading = true;
        continue;
      }
      if (!candidateSet.has(node)) continue;
      if (!activeSection && !sawSectionHeading) {
        activeSection = { label: 'ESTROFA 1', rows: [] };
        sections.push(activeSection);
      }
      if (!activeSection) continue;
      const row = extractRow(node, chordModel);
      if (row.lyric.trim() || row.chords.length) activeSection.rows.push(row);
    }

    const cleanedSections = sections.filter(section => section.rows.length);
    if (!cleanedSections.length) {
      return { ok: false, error: 'No se detectaron las líneas de las secciones. La estructura HTML de esta página requiere una adaptación.' };
    }

    const hasChordElements = cleanedSections.some(section => section.rows.some(row => row.chords.length));
    const warnings = [];
    if (!hasChordElements && /\bAcordes\b/i.test(bodyText)) {
      warnings.push('La página muestra acordes, pero no se identificaron sus elementos ni posiciones. No se importarán como si fueran correctos.');
    }

    return buildStructuredSong({
      title,
      originalKey,
      sections: cleanedSections,
      warnings,
      metadata: {
        url: urlInfo.url,
        collectionSlug: urlInfo.collectionSlug,
        collectionTitle,
        categorySlug: urlInfo.categorySlug,
        number: urlInfo.number,
        contributor
      }
    }, chordModel);
  }


  // Catálogos oficiales autorizados para importación por lotes en el laboratorio.
  // El número esperado se valida contra los enlaces reales de la página; no se
  // generan números ni URLs por secuencia.
  const ALLOWED_CATALOGS = Object.freeze({
    '1745249736-dulces-alabanzas-2025': {
      title: 'Dulces Alabanzas (2025)', expectedCount: 321, kind: 'estribillero'
    },
    'himnario-id7': {
      title: 'Himnario ID7', expectedCount: 365, kind: 'himnario'
    }
  });

  function parseCatalogUrl(value) {
    let url;
    try { url = new URL(String(value || '').trim()); }
    catch (_) { return { ok: false, error: 'El enlace del catálogo no es una URL válida.' }; }
    if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname.toLowerCase())) {
      return { ok: false, error: 'Por seguridad, solo se aceptan catálogos HTTPS de himnoteca.com.' };
    }
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length !== 2 || parts[0] !== 'himnarios' || !ALLOWED_CATALOGS[parts[1]]) {
      return { ok: false, error: 'Este catálogo no está autorizado para la importación por lotes.' };
    }
    url.hash = '';
    return { ok: true, url: url.href, collectionSlug: parts[1], ...ALLOWED_CATALOGS[parts[1]] };
  }

  function extractCatalogEntries(documentNode, sourceUrl) {
    if (!documentNode || typeof documentNode.querySelectorAll !== 'function') {
      return { ok: false, error: 'No fue posible analizar el índice del catálogo.' };
    }
    const catalog = parseCatalogUrl(sourceUrl);
    if (!catalog.ok) return catalog;
    const heading = documentNode.querySelector && documentNode.querySelector('h1');
    const headingText = String(heading && heading.textContent || '').trim();
    // No exigir el contador del texto visible: algunos índices construyen ese
    // dato dinámicamente y DOMParser recibe HTML sin ejecutar JavaScript.
    // La validación fiable se hace sobre los enlaces reales y su numeración.
    // Himnoteca puede usar "Secciones" como encabezado genérico del índice.
    // El H1 no identifica necesariamente el catálogo; la identidad se valida
    // con el slug autorizado de la URL, el total esperado y los enlaces reales.
    const genericHeadings = /^(secciones|himnarios|cat[aá]logos)$/i;
    if (headingText && !genericHeadings.test(headingText) &&
        headingText.toLocaleLowerCase('es') !== catalog.title.toLocaleLowerCase('es')) {
      return { ok: false, error: 'El título del índice no coincide con el catálogo autorizado: ' + headingText };
    }

    const entriesByNumber = new Map();
    const anchors = Array.from(documentNode.querySelectorAll('a[href]'));
    for (const anchor of anchors) {
      const href = anchor.getAttribute ? anchor.getAttribute('href') : anchor.href;
      if (!href) continue;
      let absoluteUrl;
      try { absoluteUrl = new URL(href, catalog.url).href; } catch (_) { continue; }
      const song = parseUrl(absoluteUrl);
      if (!song.ok || song.collectionSlug !== catalog.collectionSlug) continue;
      const linkText = String(anchor.textContent || '').trim();
      const listedSong = linkText.match(/^\s*(\d+)\s+(.+)$/);
      if (!listedSong) {
        return { ok: false, error: 'Un enlace del catálogo no muestra su número y título originales; se detuvo la lectura para no renumerar cantos.' };
      }
      const catalogNumber = Number(listedSong[1]);
      const title = listedSong[2].trim();
      if (!Number.isSafeInteger(catalogNumber) || catalogNumber < 1 ||
          !title || entriesByNumber.has(catalogNumber)) {
        return { ok: false, error: 'El índice contiene un número duplicado o un título vacío (n.º ' + catalogNumber + ').' };
      }
      entriesByNumber.set(catalogNumber, {
        number: catalogNumber, title, categorySlug: song.categorySlug,
        url: song.url, collectionSlug: catalog.collectionSlug
      });
    }

    const entries = Array.from(entriesByNumber.values()).sort((a, b) => a.number - b.number);
    if (entries.length !== catalog.expectedCount) {
      return { ok: false, error: 'Se esperaban ' + catalog.expectedCount + ' enlaces individuales, pero se detectaron ' +
        entries.length + '. No se iniciará la importación para evitar omisiones.' };
    }
    const firstMissingOrOutOfOrder = entries.findIndex((entry, index) => entry.number !== index + 1);
    if (firstMissingOrOutOfOrder >= 0) {
      const expectedNumber = firstMissingOrOutOfOrder + 1;
      const actualNumber = entries[firstMissingOrOutOfOrder].number;
      return { ok: false, error: 'La numeración del índice no es consecutiva: se esperaba el n.º ' +
        expectedNumber + ' y se encontró el n.º ' + actualNumber + '. No se iniciará la importación.' };
    }
    return {
      ok: true,
      catalog: {
        slug: catalog.collectionSlug, title: catalog.title, kind: catalog.kind,
        expectedCount: catalog.expectedCount, sourceUrl: catalog.url
      },
      entries
    };
  }


  async function fetchCatalogIndex(value, options) {
    const settings = options || {};
    const catalog = parseCatalogUrl(value);
    if (!catalog.ok) return catalog;
    const proxyUrl = String(settings.proxyUrl ||
      (typeof globalThis !== 'undefined' && globalThis.HIMNOTECA_PROXY_URL) || '').trim();
    if (!proxyUrl) {
      return { ok: false, error: 'El servicio seguro de conexión con Himnoteca todavía no está configurado.' };
    }

    let endpoint;
    try { endpoint = new URL(proxyUrl); }
    catch (_) { return { ok: false, error: 'La dirección del servicio de Himnoteca no es válida.' }; }
    if (endpoint.protocol !== 'https:') {
      return { ok: false, error: 'El servicio de Himnoteca debe utilizar una conexión HTTPS.' };
    }
    endpoint.searchParams.set('url', catalog.url);
    const fetcher = settings.fetcher || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    if (!fetcher) return { ok: false, error: 'Este navegador no permite consultar el servicio de Himnoteca.' };

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), settings.timeoutMs || 15000) : null;
    try {
      const response = await fetcher(endpoint.href, {
        method: 'GET', credentials: 'omit', redirect: 'error',
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined
      });
      if (!response || !response.ok) {
        let detail = '';
        try {
          const payload = await response.json();
          detail = payload && payload.error ? ' ' + payload.error : '';
        } catch (_) {}
        return { ok: false, error: 'El servicio de conexión respondió con un error HTTP' +
          (response ? ' ' + response.status : '') + '.' + detail };
      }
      const payload = await response.json();
      if (!payload || payload.ok !== true || typeof payload.html !== 'string') {
        return { ok: false, error: payload && payload.error
          ? payload.error : 'El servicio no devolvió el índice HTML esperado.' };
      }
      if (payload.sourceUrl && payload.sourceUrl !== catalog.url) {
        return { ok: false, error: 'El servicio devolvió un catálogo distinto al solicitado.' };
      }
      const Parser = settings.DOMParser || (typeof DOMParser === 'function' ? DOMParser : null);
      if (!Parser) return { ok: false, error: 'Este navegador no dispone de un analizador HTML compatible.' };
      const parsedDocument = new Parser().parseFromString(payload.html, 'text/html');
      return extractCatalogEntries(parsedDocument, catalog.url);
    } catch (error) {
      return {
        ok: false,
        error: error && error.name === 'AbortError'
          ? 'El índice de Himnoteca tardó demasiado en responder.'
          : 'No fue posible consultar el índice de Himnoteca. No se modificó ninguna canción.'
      };
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  async function fetchAndParse(value, options) {
    const settings = options || {};
    const model = settings.model || defaultModel;
    const urlInfo = parseUrl(value);
    if (!urlInfo.ok) return urlInfo;

    const proxyUrl = String(settings.proxyUrl ||
      (typeof globalThis !== 'undefined' && globalThis.HIMNOTECA_PROXY_URL) || '').trim();
    if (!proxyUrl) {
      return {
        ok: false,
        error: 'El servicio seguro de conexión con Himnoteca todavía no está configurado. No se intentó una consulta directa desde Safari.'
      };
    }

    let endpoint;
    try { endpoint = new URL(proxyUrl); }
    catch (_) { return { ok: false, error: 'La dirección del servicio de Himnoteca no es válida.' }; }
    if (endpoint.protocol !== 'https:') {
      return { ok: false, error: 'El servicio de Himnoteca debe utilizar una conexión HTTPS.' };
    }
    endpoint.searchParams.set('url', urlInfo.url);

    const fetcher = settings.fetcher || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    if (!fetcher) return { ok: false, error: 'Este navegador no permite consultar el servicio de Himnoteca.' };

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), settings.timeoutMs || 15000) : null;
    try {
      const response = await fetcher(endpoint.href, {
        method: 'GET',
        credentials: 'omit',
        redirect: 'error',
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined
      });
      if (!response || !response.ok) {
        let detail = '';
        try {
          const payload = await response.json();
          detail = payload && payload.error ? ' ' + payload.error : '';
        } catch (_) {}
        return { ok: false, error: 'El servicio de conexión respondió con un error HTTP' +
          (response ? ' ' + response.status : '') + '.' + detail };
      }
      const payload = await response.json();
      if (!payload || payload.ok !== true || typeof payload.html !== 'string') {
        return { ok: false, error: payload && payload.error
          ? payload.error
          : 'El servicio de conexión no devolvió el contenido HTML esperado.' };
      }
      if (payload.sourceUrl && payload.sourceUrl !== urlInfo.url) {
        return { ok: false, error: 'El servicio devolvió una página distinta a la solicitada.' };
      }
      if (typeof DOMParser !== 'function') {
        return { ok: false, error: 'Este navegador no dispone de un analizador HTML compatible.' };
      }
      const parsedDocument = new DOMParser().parseFromString(payload.html, 'text/html');
      const result = extractPageData(parsedDocument, urlInfo.url, model);
      // La ruta individual puede contener un ID interno de Himnoteca, no el
      // número impreso del himnario. En lotes prevalece el número leído del índice.
      if (result.ok && Number.isSafeInteger(settings.catalogNumber) && settings.catalogNumber > 0) {
        result.song.source.number = settings.catalogNumber;
      }
      return result;
    } catch (error) {
      const aborted = error && error.name === 'AbortError';
      return {
        ok: false,
        error: aborted
          ? 'El servicio de conexión tardó demasiado en responder. Intenta nuevamente con conexión estable.'
          : 'No fue posible comunicarse con el servicio seguro de Himnoteca. No se modificó ninguna canción.'
      };
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  return {
    version: 1,
    parseUrl,
    parseCatalogUrl,
    extractCatalogEntries,
    fetchCatalogIndex,
    buildStructuredSong,
    extractPageData,
    fetchAndParse
  };
});