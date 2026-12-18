const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'presentacion/index.html'), 'utf8');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');

assert.match(html, /<html lang="es-MX">/);
assert.match(html, /<title>Cancionero \| Himnario y Estribillero de la Iglesia de Dios Séptimo Día<\/title>/);
assert.match(html, /<meta name="description"/);
assert.match(html, /<meta name="robots" content="index,follow/);
assert.match(html, /<link rel="canonical" href="https:\/\/alda-creator\.github\.io\/cancionero-pruebas\/presentacion\/">/);
assert.match(html, /<h1>Los cantos de tu iglesia/);
assert.match(html, /365/);
assert.match(html, /321/);
assert.match(html, /686 cantos/);
assert.match(html, /Himnario ID7/);
assert.match(html, /Dulces Alabanzas/);
assert.match(html, /Mi Set/);
assert.match(html, /Director/);
assert.match(html, /Músicos/);
assert.match(html, /Proyección/);
assert.match(html, /https:\/\/alda-creator\.github\.io\/cancionero\//);
assert.doesNotMatch(html, /<link[^>]+rel=["']manifest["']/i);
assert.doesNotMatch(html, /serviceWorker\.register/i);

const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(jsonLd, 'SoftwareApplication structured data exists');
const structured = JSON.parse(jsonLd[1]);
assert.equal(structured['@type'], 'SoftwareApplication');
assert.equal(structured.name, 'Cancionero');
assert.equal(structured.offers.price, '0');

assert.match(sitemap, /<loc>https:\/\/alda-creator\.github\.io\/cancionero-pruebas\/presentacion\/<\/loc>/);
console.log('Public site SEO checks passed.');

assert.match(html, /686 cantos oficiales/);
assert.match(html, /cantos de uso congregacional/);
assert.match(html, /agregando sus letras y acordes/);
assert.match(html, /inicialmente con conexión a internet/);
assert.match(html, /incluso cuando no tengas conexión/);

assert.match(html, /https:\/\/wa\.me\/52\d{10}\?text=/);
assert.match(html, /Contactar por WhatsApp/);
console.log('WhatsApp public contact checks passed.');
