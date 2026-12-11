const assert = require('node:assert/strict');

// Los tests validan el formato y el aislamiento del laboratorio, no un número
// de versión concreto que cambia en cada publicación.
function assertLabVersionLabel(html) {
  assert.match(
    html,
    /v\d+\.\d+\.\d+(?:\.\d+)? · [^<\n]+ · \(PRUEBAS\)/,
    'La etiqueta debe identificar una versión y el entorno de PRUEBAS.'
  );
}

function assertLabCacheVersion(serviceWorker) {
  const match = serviceWorker.match(/const CACHE_NAME = ['"]([^'"]+)['"]/);
  assert.ok(match, 'El Service Worker debe declarar CACHE_NAME.');
  assert.match(
    match[1],
    /^cancionero-lab-cache-v\d+$/,
    'La caché debe pertenecer al espacio aislado del laboratorio y tener versión numérica.'
  );
}

module.exports = { assertLabVersionLabel, assertLabCacheVersion };
