const assert = require('node:assert/strict');

// Los tests validan el formato y el aislamiento del laboratorio, no un número
// de versión concreto que cambia en cada publicación.
function assertLabVersionLabel(html) {
  const element = html.match(/<div\b[^>]*class=["'][^"']*\bapp-version\b[^"']*["'][^>]*>([^<]+)<\/div>/);
  assert.ok(element, 'La interfaz debe mostrar su etiqueta de versión.');
  assert.match(
    element[1].trim(),
    /^v\d+\.\d+\.\d+(?:\.\d+)? · .+ · \(PRUEBAS\)$/,
    'La etiqueta debe identificar una versión y el entorno de PRUEBAS.'
  );
}

function assertLabCacheVersion(serviceWorker) {
  const declarations = [...serviceWorker.matchAll(/const CACHE_NAME = ['"]([^'"]+)['"]/g)];
  assert.equal(declarations.length, 1, 'El Service Worker debe declarar una sola CACHE_NAME.');
  assert.match(
    declarations[0][1],
    /^cancionero-lab-cache-v\d+$/,
    'La caché debe pertenecer al espacio aislado del laboratorio y tener versión numérica.'
  );
}

module.exports = { assertLabVersionLabel, assertLabCacheVersion };
