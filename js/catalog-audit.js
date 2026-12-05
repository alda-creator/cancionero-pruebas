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

  return { version: 1, catalogs: CATALOGS, auditDocuments };
});
