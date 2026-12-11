const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

for (const role of ['director', 'musician', 'projection']) {
  assert.ok(
    html.includes(`data-sync-role="${role}" aria-pressed="false" onclick="chooseSyncRole('${role}')"`),
    `La tarjeta ${role} debe conservar su acción de selección y estado accesible.`
  );
}
assert.ok(html.includes('.role-card[data-sync-role="director"] { --role-accent:#d6a84f; }'));
assert.ok(html.includes('.role-card[data-sync-role="musician"] { --role-accent:#3b82f6; }'));
assert.ok(html.includes('.role-card[data-sync-role="projection"] { --role-accent:#8b5cf6; }'));
assert.ok(html.includes('@media (max-width:680px) { .role-cards { grid-template-columns:1fr;'));
assert.ok(html.includes('@media (prefers-reduced-motion:reduce)'));
assert.ok(sw.includes("const CACHE_NAME = 'cancionero-lab-cache-v120'"));
assert.ok(sw.includes("LEGACY_CACHE_NAMES = ['cancionero-cache-v65']"));

console.log('Director role-card visual contract tests passed.');
