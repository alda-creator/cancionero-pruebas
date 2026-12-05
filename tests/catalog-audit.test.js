'use strict';
const assert = require('node:assert/strict');
const audit = require('../js/catalog-audit.js');

const model = {
  validateStructuredContent(value) {
    return value && value.version === 2 && Array.isArray(value.blocks)
      ? { valid: true, errors: [] }
      : { valid: false, errors: ['estructura inválida'] };
  }
};

function makeDoc(slug, kind, title, number) {
  const sourceUrl = 'https://www.himnoteca.com/himnarios/' + slug + '/categoria/' + number + '-canto';
  const structure = {
    version: 2,
    blocks: [{
      id: 'block-' + number, label: 'ESTROFA 1',
      rows: [{
        id: 'row-' + number, lyric: 'Letra de prueba',
        chords: [{ id: 'chord-' + number, root: 'C', quality: '', bass: null,
          position: { offset: 0, affinity: 'before' } }]
      }]
    }]
  };
  return {
    id: 'official_' + slug.replace(/[^a-z0-9_-]/gi, '_') + '_' + number,
    data: {
      id: 'official_' + slug.replace(/[^a-z0-9_-]/gi, '_') + '_' + number,
      title: 'Canto ' + number, rawText: 'Letra de prueba',
      isOfficial: true, structuredContent: structure,
      source: { provider: 'himnoteca', collectionSlug: slug, number,
        url: sourceUrl, collectionTitle: title },
      officialCatalog: { slug, title, kind, number, sourceUrl }
    }
  };
}

const es = audit.catalogs['1745249736-dulces-alabanzas-2025'];
const hi = audit.catalogs['himnario-id7'];
const docs = [];
for (let n = 1; n <= es.expected; n++) docs.push(makeDoc('1745249736-dulces-alabanzas-2025', es.kind, es.title, n));
for (let n = 1; n <= hi.expected; n++) docs.push(makeDoc('himnario-id7', hi.kind, hi.title, n));
docs.push({ id: 'community-1', data: { title: 'Canción comunitaria' } });

const good = audit.auditDocuments(docs, model);
assert.equal(good.totalDocuments, 687);
assert.equal(good.officialCount, 686);
assert.equal(good.communityCount, 1);
assert.equal(good.success, true);
assert.equal(good.summaries['1745249736-dulces-alabanzas-2025'].valid, 321);
assert.equal(good.summaries['himnario-id7'].valid, 365);

const broken = docs.filter(doc => !(doc.data.officialCatalog && doc.data.officialCatalog.number === 12 &&
  doc.data.officialCatalog.slug === 'himnario-id7'));
const bad = audit.auditDocuments(broken, model);
assert.equal(bad.success, false);
assert.equal(bad.summaries['himnario-id7'].missingNumbers, 1);
assert.ok(bad.issues.some(issue => issue.message === 'Número faltante.'));

const duplicate = docs.concat([makeDoc('himnario-id7', hi.kind, hi.title, 12)]);
const duplicated = audit.auditDocuments(duplicate, model);
assert.equal(duplicated.success, false);
assert.equal(duplicated.summaries['himnario-id7'].duplicateNumbers, 1);
assert.equal(duplicated.duplicateRecords.length, 2);
assert.ok(duplicated.duplicateRecords.every(item => item.number === 12 && item.title === 'Canto 12'));

// Los documentos oficiales fuera de los dos catálogos autorizados o fuera
// del rango numérico no pueden quedar ocultos detrás de un resultado exitoso.
const outOfScope = docs.concat([{
  id: 'official_manual_extra',
  data: {
    id: 'official_manual_extra', title: 'Registro oficial fuera de alcance',
    rawText: 'No debe migrarse', isOfficial: true,
    officialCatalog: { slug: 'catalogo-no-autorizado', number: 1 }
  }
}]);
const outOfScopeResult = audit.auditDocuments(outOfScope, model);
assert.equal(outOfScopeResult.scopeClean, false);
assert.equal(outOfScopeResult.extras.length, 1);
assert.equal(outOfScopeResult.success, false);

const outOfRange = docs.concat([makeDoc('himnario-id7', hi.kind, hi.title, 366)]);
const outOfRangeResult = audit.auditDocuments(outOfRange, model);
assert.equal(outOfRangeResult.scopeClean, false);
assert.equal(outOfRangeResult.additionalRecords.length, 1);
assert.equal(outOfRangeResult.success, false);

// Las asignaciones manuales del editor se conservan fuera del lote histórico.
const manualAddition = {
  id: 'song_manual_test',
  data: {
    id: 'song_manual_test', title: 'Canto agregado manualmente',
    rawText: 'Letra manual', isOfficial: true,
    officialCatalog: { slug: 'himnario-id7', title: 'Himnario ID7', kind: 'himnario', number: 366, manualAssignment: true }
  }
};
const withManualAddition = audit.auditDocuments(docs.concat([manualAddition]), model);
assert.equal(withManualAddition.success, true);
assert.equal(withManualAddition.scopeClean, true);
assert.equal(withManualAddition.manualRecords.length, 1);
assert.equal(withManualAddition.additionalRecords.length, 0);
assert.equal(withManualAddition.manualRecords[0].id, 'song_manual_test');

// Una asignación manual dentro del rango 1..365 también queda fuera del
// catálogo histórico; no puede sustituir ni duplicar un número importado.
const inRangeManual = {
  id: 'song_manual_inrange',
  data: {
    id: 'song_manual_inrange', title: 'Incorporación manual dentro de rango',
    rawText: 'Letra manual', isOfficial: true,
    officialCatalog: { slug: 'himnario-id7', title: 'Himnario ID7', kind: 'himnario', number: 12, manualAssignment: true }
  }
};
const withInRangeManual = audit.auditDocuments(docs.concat([inRangeManual]), model);
assert.equal(withInRangeManual.success, true);
assert.equal(withInRangeManual.summaries['himnario-id7'].found, 365);
assert.equal(withInRangeManual.summaries['himnario-id7'].valid, 365);
assert.equal(withInRangeManual.manualRecords.length, 1);
assert.equal(withInRangeManual.manualRecords[0].number, 12);
assert.equal(withInRangeManual.additionalRecords.length, 0);

// Una marca parcial (solo ID song_ o solo manualAssignment) se excluye y
// bloquea el alcance hasta que se clasifique correctamente.
const malformedManual = {
  id: 'song_manual_unmarked',
  data: {
    id: 'song_manual_unmarked', title: 'Manual sin metadata de asignación',
    rawText: 'Letra manual', isOfficial: true,
    officialCatalog: { slug: 'himnario-id7', title: 'Himnario ID7', kind: 'himnario', number: 12 }
  }
};
const withMalformedManual = audit.auditDocuments(docs.concat([malformedManual]), model);
assert.equal(withMalformedManual.success, false);
assert.equal(withMalformedManual.additionalRecords.length, 1);
assert.equal(withMalformedManual.summaries['himnario-id7'].found, 365);

const noChordDocs = docs.map(doc => {
  if (doc.data.officialCatalog && doc.data.officialCatalog.slug === 'himnario-id7' &&
      doc.data.officialCatalog.number === 4) {
    const data = { ...doc.data, structuredContent: { version: 2, blocks: [{ id: 'b', label: 'ESTROFA', rows: [{ id: 'r', lyric: 'Solo letra', chords: [] }] }] } };
    return { ...doc, data };
  }
  return doc;
});
const noChordResult = audit.auditDocuments(noChordDocs, model);
assert.equal(noChordResult.withoutChordRecords.length, 1);
assert.equal(noChordResult.withoutChordRecords[0].number, 4);

const invalid = docs.map(doc => {
  if (doc.data.officialCatalog && doc.data.officialCatalog.slug === 'himnario-id7' &&
      doc.data.officialCatalog.number === 3) {
    return { ...doc, data: { ...doc.data, structuredContent: null } };
  }
  return doc;
});
const invalidResult = audit.auditDocuments(invalid, model);
assert.equal(invalidResult.success, false);
assert.ok(invalidResult.issues.some(issue => issue.number === 3 && issue.message.includes('estructura musical')));

console.log('Pruebas de auditoría de catálogos: OK');


const { webcrypto } = require('node:crypto');
(async () => {
  const manifest = await audit.buildManifest(docs, good, webcrypto);
  assert.equal(manifest.entries.length, 686);
  assert.equal(manifest.scope.total, 686);
  assert.equal(manifest.entries.filter(item => item.slug === 'himnario-id7').length, 365);
  assert.equal(manifest.entries.filter(item => item.slug === '1745249736-dulces-alabanzas-2025').length, 321);
  assert.equal(new Set(manifest.entries.map(item => item.id)).size, 686);
  assert.match(manifest.entries[0].sha256, /^[a-f0-9]{64}$/);
  const repeated = await audit.buildManifest(docs, good, webcrypto);
  assert.equal(repeated.entries[0].sha256, manifest.entries[0].sha256);
  const changed = docs.map(doc => doc.id === manifest.entries[0].id
    ? { ...doc, data: { ...doc.data, rawText: doc.data.rawText + ' cambio' } } : doc);
  const changedAudit = audit.auditDocuments(changed, model);
  const changedManifest = await audit.buildManifest(changed, changedAudit, webcrypto);
  assert.notEqual(changedManifest.entries[0].sha256, manifest.entries[0].sha256);
  const sameComparison = audit.compareManifests(manifest, repeated);
  assert.equal(sameComparison.match, true);
  assert.equal(sameComparison.compared, 686);
  const changedComparison = audit.compareManifests(manifest, changedManifest);
  assert.equal(changedComparison.match, false);
  assert.ok(changedComparison.mismatches.some(item => item.includes('Contenido o metadatos modificados')));
  const missingComparison = audit.compareManifests(manifest, {
    ...manifest, entries: manifest.entries.slice(1)
  });
  assert.equal(missingComparison.match, false);
  const malformedComparison = audit.compareManifests(manifest, {
    ...manifest, entries: manifest.entries.map((item, index) => index ? item : { ...item, sha256: 'bad' })
  });
  assert.equal(malformedComparison.match, false);

  await assert.rejects(() => audit.buildManifest(docs, bad, webcrypto), /condiciones/);
  const manualInsideRange = docs.concat([inRangeManual]);
  const manualAudit = audit.auditDocuments(manualInsideRange, model);
  const manualManifest = await audit.buildManifest(manualInsideRange, manualAudit, webcrypto);
  assert.equal(manualManifest.entries.length, 686);
  const partial = docs.concat([malformedManual]);
  const partialAudit = audit.auditDocuments(partial, model);
  await assert.rejects(() => audit.buildManifest(partial, partialAudit, webcrypto), /condiciones/);
  console.log('Pruebas de manifiesto SHA-256: OK');
})().catch(error => { console.error(error); process.exitCode = 1; });
