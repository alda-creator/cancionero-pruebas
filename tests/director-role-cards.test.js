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
assert.match(sw, /const CACHE_NAME = ['\"]cancionero-lab-cache-v\\d+['\"]/);
assert.ok(sw.includes("LEGACY_CACHE_NAMES = ['cancionero-cache-v65']"));

assert.ok(html.includes('onclick="switchMainView(\'songs\')">← Volver a Canciones</button>'), 'El botón visible de regreso debe conservarse.');

const gestureStart = html.indexOf('// --- GESTOS TÁCTILES ---');
const gestureEnd = html.indexOf('// Doble toque en el centro', gestureStart);
assert.ok(gestureStart >= 0 && gestureEnd > gestureStart, 'El manejador global de gestos debe existir.');
const gestures = html.slice(gestureStart, gestureEnd);
assert.match(gestures, /const isModeViewVisible = modeView && !modeView\.hidden/);
assert.match(gestures, /if \(isModeViewVisible && edgeBackSwipe\) \{\s*switchMainView\('songs'\);\s*return;/);
assert.ok(gestures.indexOf('if (isModeViewVisible && edgeBackSwipe)') < gestures.indexOf('if (isEditorVisible && edgeBackSwipe)'), 'El gesto de la pantalla de roles debe resolverse antes de los gestos de edición.');

console.log('Director role-card visual contract tests passed.');
