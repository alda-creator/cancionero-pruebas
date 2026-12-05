(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CancioneroCatalogAudit = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CATALOGS = Object.freeze({
    '1745249736-dulces-alabanzas-2025': {
      title: 'Dulces Alabanzas (2025)', kind: 'estribillero', expected: 321
    },
    'himnario-id7': {
      title: 'Himnario ID7', kind: 'himnario', expected: 365
    }
  });

  function auditDocuments(documents, chordModel) {
    const issues = [];
    const summaries = {};
    const recordsByCatalog = {};
    const extras = [];
    const duplicateRecords = [];
    const withoutChordRecords = [];
    const additionalRecords = [];
    const manualRecords = [];
    let officialCount = 0;
    let communityCount = 0;

    Object.keys(CATALOGS).forEach(slug => {
      recordsByCatalog[slug] = new Map();
      summaries[slug] = {
        title: CATALOGS[slug].title, expected: CATALOGS[slug].expected,
        found: 0, valid: 0, blocks: 0, rows: 0, chords: 0,
        withoutChords: 0, additionalManual: 0
      };
    });

    (Array.isArray(documents) ? documents : []).forEach(entry => {
      const id = String(entry && entry.id || '');
      const data = entry && entry.data && typeof entry.data === 'object' ? entry.data : {};
      if (data.isOfficial !== true) {
        communityCount++;
        return;
      }
      officialCount++;
      const meta = data.officialCatalog && typeof data.officialCatalog === 'object'
        ? data.officialCatalog : {};
      const source = data.source && typeof data.source === 'object' ? data.source : {};
      const slug = String(meta.slug || source.collectionSlug || '');
      const catalog = CATALOGS[slug];
      if (!catalog) {
        extras.push({ id, title: data.title || '(sin título)', slug: slug || '(sin colección)' });
        return;
      }

      const summary = summaries[slug];
      const number = Number(meta.number);
      // Las incorporaciones manuales nunca forman parte del lote histórico,
      // incluso si reciben por error un número dentro del rango oficial.
      // Si solo una de las dos marcas coincide (metadata/ID), se consideran
      // adicionales no clasificados y la auditoría falla de forma cerrada.
      if (meta.manualAssignment === true || id.startsWith('song_')) {
        summary.additionalManual++;
        const record = {
          id, catalog: catalog.title,
          number: Number.isSafeInteger(number) && number > 0 ? number : '—',
          title: data.title || '',
          sourceProvider: source.provider || '',
          sourceNumber: source.number ?? '',
          sourceUrl: source.url || '',
          officialSourceUrl: meta.sourceUrl || '',
          manualAssignment: meta.manualAssignment === true
        };
        if (record.manualAssignment && id.startsWith('song_')) manualRecords.push(record);
        else additionalRecords.push(record);
        return;
      }
      if (!Number.isSafeInteger(number) || number < 1) {
        issues.push({ id, catalog: catalog.title, number: '—', message: 'Número oficial ausente o inválido.' });
        return;
      }
      if (number > catalog.expected) {
        summary.additionalManual++;
        additionalRecords.push({
          id, catalog: catalog.title, number, title: data.title || '',
          sourceProvider: source.provider || '', sourceNumber: source.number ?? '',
          sourceUrl: source.url || '', officialSourceUrl: meta.sourceUrl || '',
          manualAssignment: meta.manualAssignment === true
        });
        return;
      }

      summary.found++;
      const numbered = recordsByCatalog[slug];
      if (!numbered.has(number)) numbered.set(number, []);
      numbered.get(number).push(id);
      const label = catalog.title + ' n.º ' + number;
      let hasChord = false;
      let valid = true;
      function issue(message) {
        valid = false;
        issues.push({ id, catalog: catalog.title, number, message });
      }

      if (meta.kind !== catalog.kind) issue('Tipo de catálogo incorrecto.');
      if (String(meta.title || '') !== catalog.title) issue('Título de colección incorrecto o ausente.');
      if (source.provider !== 'himnoteca') issue('Proveedor de origen distinto de Himnoteca.');
      if (String(source.collectionSlug || '') !== slug) issue('El slug de source no coincide con officialCatalog.');
      if (Number(source.number) !== number) issue('El número de source no coincide con officialCatalog.');
      if (!String(data.title || '').trim()) issue('Falta el título del canto.');
      if (!String(data.rawText || '').trim()) issue('Falta el respaldo de texto.');
      if (!String(meta.sourceUrl || '').trim()) issue('Falta officialCatalog.sourceUrl.');
      if (String(meta.sourceUrl || '') !== String(source.url || '')) issue('La URL de origen no coincide entre metadatos.');
      if (!data.structuredContent || !chordModel ||
          typeof chordModel.validateStructuredContent !== 'function') {
        issue('No está disponible la estructura musical o su validador.');
      } else {
        const validation = chordModel.validateStructuredContent(data.structuredContent);
        if (!validation.valid) issue('Estructura musical inválida: ' + (validation.errors || []).slice(0, 2).join(' '));
        const blocks = Array.isArray(data.structuredContent.blocks) ? data.structuredContent.blocks : [];
        if (!blocks.length) issue('La estructura musical no contiene secciones.');
        summary.blocks += blocks.length;
        blocks.forEach(block => {
          const rows = Array.isArray(block && block.rows) ? block.rows : [];
          summary.rows += rows.length;
          rows.forEach(row => {
            const chords = Array.isArray(row && row.chords) ? row.chords : [];
            summary.chords += chords.length;
            if (chords.length) hasChord = true;
          });
        });
        if (validation.valid && blocks.length) valid = valid && true;
        if (!hasChord) {
          summary.withoutChords++;
          withoutChordRecords.push({ id, catalog: catalog.title, number, title: data.title || '', blocks: blocks.length, rows: blocks.reduce((total, block) => total + ((block.rows || []).length), 0), rawTextLength: String(data.rawText || '').length });
        }
      }
      if (valid) summary.valid++;
      void label;
    });

    Object.keys(CATALOGS).forEach(slug => {
      const catalog = CATALOGS[slug];
      const summary = summaries[slug];
      const numbered = recordsByCatalog[slug];
      for (let number = 1; number <= catalog.expected; number++) {
        const ids = numbered.get(number) || [];
        if (!ids.length) {
          issues.push({ id: '—', catalog: catalog.title, number, message: 'Número faltante.' });
        } else if (ids.length > 1) {
          issues.push({ id: ids.join(', '), catalog: catalog.title, number, message: 'Número duplicado en varios documentos.' });
        }
      }
      const duplicateEntries = Array.from(numbered.entries()).filter(([, ids]) => ids.length > 1);
      summary.duplicateNumbers = duplicateEntries.length;
      duplicateEntries.forEach(([number, ids]) => {
        ids.forEach(id => {
          const entry = (Array.isArray(documents) ? documents : []).find(item => String(item && item.id || '') === id);
          const data = entry && entry.data || {};
          const meta = data.officialCatalog || {};
          const source = data.source || {};
          duplicateRecords.push({ id, catalog: catalog.title, number, title: data.title || '', kind: meta.kind || '', provider: source.provider || '', sourceNumber: source.number ?? '', sourceSlug: source.collectionSlug || '', sourceUrl: source.url || '', officialSourceUrl: meta.sourceUrl || '', hasStructuredContent: !!data.structuredContent, structuredVersion: data.structuredContent && data.structuredContent.version || '', createdAt: data.createdAt || '', updatedAt: data.updatedAt || '' });
        });
      });
      summary.missingNumbers = Array.from({ length: catalog.expected }, (_, i) => i + 1)
        .filter(number => !numbered.has(number)).length;
      summary.complete = summary.found === catalog.expected &&
        summary.valid === catalog.expected && summary.missingNumbers === 0 &&
        summary.duplicateNumbers === 0;
    });

    // Un manifiesto limpio exige que no haya documentos oficiales fuera del
    // alcance autorizado, además de completar ambos catálogos sin incidencias.
    // Los documentos comunitarios se cuentan, pero no forman parte del alcance.
    const scopeClean = extras.length === 0 && additionalRecords.length === 0;
    const catalogsComplete = Object.values(summaries).every(item => item.complete);

    return {
      totalDocuments: Array.isArray(documents) ? documents.length : 0,
      officialCount, communityCount, summaries, extras, issues,
      duplicateRecords, withoutChordRecords, additionalRecords, manualRecords,
      scopeClean,
      success: catalogsComplete && scopeClean && issues.length === 0
    };
  }


  function canonicalize(value) {
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) throw new Error('El documento contiene un número no serializable.');
      return value;
    }
    if (value === undefined) return null;
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value instanceof Date) return { __type: 'Date', iso: value.toISOString() };
    if (value && typeof value === 'object') {
      if (Number.isInteger(value.seconds) && Number.isInteger(value.nanoseconds) &&
          typeof value.toDate === 'function') {
        return { __type: 'FirestoreTimestamp', seconds: value.seconds, nanoseconds: value.nanoseconds };
      }
      const proto = Object.getPrototypeOf(value);
      if (proto !== Object.prototype && proto !== null) {
        throw new Error('Tipo de dato no compatible con hash estable: ' +
          (value.constructor && value.constructor.name || 'objeto'));
      }
      const output = {};
      Object.keys(value).sort().forEach(key => {
        if (value[key] !== undefined) output[key] = canonicalize(value[key]);
      });
      return output;
    }
    throw new Error('El documento contiene un valor no serializable.');
  }

  async function buildManifest(documents, auditResult, cryptoApi) {
    const expectedTotal = 686;
    if (!auditResult || auditResult.success !== true || auditResult.scopeClean !== true ||
        !Array.isArray(auditResult.manualRecords) || auditResult.manualRecords.some(item =>
          item.manualAssignment !== true || !String(item.id || '').startsWith('song_')) ||
        !Array.isArray(auditResult.additionalRecords) || auditResult.additionalRecords.length ||
        !Array.isArray(auditResult.extras) || auditResult.extras.length ||
        !Array.isArray(documents)) {
      throw new Error('La auditoría no cumple todas las condiciones para generar el manifiesto.');
    }
    const counts = {
      '1745249736-dulces-alabanzas-2025': 321,
      'himnario-id7': 365
    };
    Object.keys(counts).forEach(slug => {
      const summary = auditResult.summaries && auditResult.summaries[slug];
      if (!summary || summary.complete !== true || summary.found !== counts[slug] ||
          summary.valid !== counts[slug] || summary.missingNumbers !== 0 ||
          summary.duplicateNumbers !== 0) {
        throw new Error('El catálogo ' + slug + ' no cumple su conteo exacto.');
      }
    });
    const selected = documents.filter(entry => {
      const data = entry && entry.data || {};
      const meta = data.officialCatalog || {};
      return data.isOfficial === true &&
        Object.prototype.hasOwnProperty.call(counts, String(meta.slug || '')) &&
        meta.manualAssignment !== true && !String(entry.id || '').startsWith('song_');
    });
    if (selected.length !== expectedTotal) {
      throw new Error('El alcance produjo ' + selected.length + ' documentos; se requieren exactamente 686.');
    }
    const seen = new Set();
    const entries = selected.map(entry => {
      const id = String(entry.id || '');
      const data = entry.data || {};
      const meta = data.officialCatalog || {};
      const source = data.source || {};
      const slug = String(meta.slug || '');
      const number = Number(meta.number);
      if (!id.startsWith('official_') || !Number.isSafeInteger(number) ||
          number < 1 || number > counts[slug] || seen.has(id) ||
          source.provider !== 'himnoteca' || source.collectionSlug !== slug ||
          Number(source.number) !== number || !data.title ||
          !meta.sourceUrl || meta.sourceUrl !== source.url) {
        throw new Error('Documento fuera de contrato o duplicado; se bloquea el manifiesto: ' + id);
      }
      seen.add(id);
      return { id, slug, number, title: String(data.title), data };
    });
    if (seen.size !== expectedTotal) throw new Error('Los identificadores no son únicos.');
    const byNumber = new Map(entries.map(item => [item.slug + '#' + item.number, item]));
    Object.keys(counts).forEach(slug => {
      for (let number = 1; number <= counts[slug]; number++) {
        if (!byNumber.has(slug + '#' + number)) {
          throw new Error('Falta ' + slug + ' n.º ' + number + ' en el manifiesto.');
        }
      }
    });
    const crypto = cryptoApi || (typeof globalThis !== 'undefined' && globalThis.crypto);
    if (!crypto || !crypto.subtle || typeof TextEncoder === 'undefined') {
      throw new Error('Este navegador no ofrece SHA-256 mediante Web Crypto.');
    }
    const manifestEntries = [];
    for (const item of entries.sort((a, b) =>
      a.slug.localeCompare(b.slug) || a.number - b.number)) {
      const canonical = JSON.stringify(canonicalize(item.data));
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
      const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      manifestEntries.push({ id: item.id, slug: item.slug, number: item.number, title: item.title, sha256: hash });
    }
    return {
      format: 'cancionero-catalog-manifest',
      version: 1,
      sourceProject: 'cancionero-pruebas',
      scope: { total: expectedTotal, catalogs: counts },
      hash: { algorithm: 'SHA-256', canonicalization: 'JSON UTF-8; claves ordenadas recursivamente; Firestore Timestamp normalizado' },
      entries: manifestEntries
    };
  }

  function compareManifests(saved, current) {
    const fail = message => ({ match: false, compared: 0, mismatches: [message] });
    if (!saved || !current || saved.format !== 'cancionero-catalog-manifest' ||
        current.format !== 'cancionero-catalog-manifest' ||
        saved.version !== 1 || current.version !== 1 ||
        saved.sourceProject !== 'cancionero-pruebas' || current.sourceProject !== 'cancionero-pruebas' ||
        saved.hash?.algorithm !== 'SHA-256' || current.hash?.algorithm !== 'SHA-256' ||
        saved.scope?.total !== 686 || current.scope?.total !== 686 ||
        saved.scope?.catalogs?.['1745249736-dulces-alabanzas-2025'] !== 321 ||
        current.scope?.catalogs?.['1745249736-dulces-alabanzas-2025'] !== 321 ||
        saved.scope?.catalogs?.['himnario-id7'] !== 365 ||
        current.scope?.catalogs?.['himnario-id7'] !== 365 ||
        !Array.isArray(saved.entries) || !Array.isArray(current.entries) ||
        saved.entries.length !== 686 || current.entries.length !== 686) {
      return fail('Formato, proyecto o alcance del manifiesto incorrecto.');
    }
    const index = entries => {
      const map = new Map();
      for (const item of entries) {
        if (!item || typeof item.id !== 'string' || typeof item.slug !== 'string' ||
            !Number.isSafeInteger(item.number) || typeof item.title !== 'string' ||
            !/^[a-f0-9]{64}$/.test(item.sha256 || '') || map.has(item.id)) return null;
        map.set(item.id, item);
      }
      return map;
    };
    const savedMap = index(saved.entries);
    const currentMap = index(current.entries);
    if (!savedMap || !currentMap) return fail('Hay entradas inválidas o identificadores duplicados.');
    const mismatches = [];
    for (const [id, oldEntry] of savedMap) {
      const newEntry = currentMap.get(id);
      if (!newEntry) {
        mismatches.push('Falta en la lectura actual: ' + id);
        continue;
      }
      if (oldEntry.slug !== newEntry.slug || oldEntry.number !== newEntry.number ||
          oldEntry.title !== newEntry.title || oldEntry.sha256 !== newEntry.sha256) {
        mismatches.push('Contenido o metadatos modificados: ' + id);
      }
    }
    for (const id of currentMap.keys()) {
      if (!savedMap.has(id)) mismatches.push('Registro nuevo en la lectura actual: ' + id);
    }
    return { match: mismatches.length === 0, compared: savedMap.size, mismatches };
  }

  return { version: 1, catalogs: CATALOGS, auditDocuments, buildManifest, canonicalize, compareManifests };
});
