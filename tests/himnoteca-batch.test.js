'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');

const index = fs.readFileSync('index.html', 'utf8');

assert(index.includes("async function runHimnotecaCatalogImport(slug)"));
assert(index.includes("const entries = index.entries;"));
assert(!index.includes("index.entries.slice(0, 5)"));
assert(index.includes("window.confirm("));
assert(index.includes("await waitForHimnotecaImport(2300)"));
assert(index.includes("completed === catalog.expectedCount"));
assert(index.includes("No se sobrescribió el documento existente."));
assert(index.includes("Puedes volver a iniciar este mismo catálogo"));
assert(index.includes("Destino: Firebase cancionero-pruebas. Producción no fue modificada."));
assert(index.includes("projectId: \"cancionero-pruebas\""));
assert(index.includes("Importar 321 · Dulces Alabanzas (2025)"));
assert(index.includes("Importar 365 · Himnario ID7"));
assert(!index.includes("runHimnotecaCatalogPilot"));
console.log('Full catalog import safeguards passed.');
