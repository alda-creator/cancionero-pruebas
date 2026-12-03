const assert = require('node:assert/strict');
const assignment = require('../js/catalog-assignment.js');
const order = require('../js/catalog-order.js');

const himnario = assignment.buildCatalogMetadata('himnario', '365');
assert.deepEqual(himnario, {
  ok: true,
  metadata: { slug: 'himnario-id7', title: 'Himnario ID7', kind: 'himnario', number: 365 }
});
const estribillo = assignment.buildCatalogMetadata('estribillero', '001');
assert.equal(estribillo.ok, true);
assert.equal(estribillo.metadata.number, 1);
for (const value of ['', '0', '1.5', '366', '-1', 'abc']) {
  assert.equal(assignment.buildCatalogMetadata('himnario', value).ok, false, 'rechaza número inválido: ' + value);
}
assert.equal(assignment.buildCatalogMetadata('estribillero', '322').ok, false);
assert.equal(assignment.buildCatalogMetadata('otro', '1').ok, false);

const songs = [
  { id: 'official_1', title: 'Himno uno', isOfficial: true,
    officialCatalog: { slug: 'himnario-id7', kind: 'himnario', number: 12, title: 'Himnario ID7' } },
  { id: 'official_2', title: 'Estribillo uno', isOfficial: true,
    officialCatalog: { slug: '1745249736-dulces-alabanzas-2025', kind: 'estribillero', number: 12, title: 'Dulces Alabanzas (2025)' } },
  { id: 'community', title: 'Canto comunitario' }
];
assert.equal(assignment.findNumberConflict(songs, 'himnario', 12, 'new-song', order).title, 'Himno uno');
assert.equal(assignment.findNumberConflict(songs, 'estribillero', 12, 'new-song', order).title, 'Estribillo uno');
assert.equal(assignment.findNumberConflict(songs, 'himnario', 12, 'official_1', order), null);
assert.equal(assignment.findNumberConflict(songs, 'himnario', 13, 'new-song', order), null);

console.log('Pruebas de clasificación manual del catálogo: correctas.');
