const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

for (const role of ['director', 'musician', 'projection']) {
  const escaped = role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(html, new RegExp(`<button class="role-card"[^>]*data-sync-role="${escaped}"[^>]*onclick="chooseSyncRole\\('${escaped}'\\)"`));
}
assert.match(html, /\.role-card\[data-sync-role="director"\] \{ --role-accent:#d6a84f; \}/);
assert.match(html, /\.role-card\[data-sync-role="musician"\] \{ --role-accent:#3b82f6; \}/);
assert.match(html, /\.role-card\[data-sync-role="projection"\] \{ --role-accent:#8b5cf6; \}/);
assert.match(html, /@media \(max-width:680px\) \{ \.role-cards \{ grid-template-columns:1fr;/);
assert.match(html, /prefers-reduced-motion:reduce/);
assert.match(sw, /cancionero-lab-cache-v120/);
assert.match(sw, /LEGACY_CACHE_NAMES = \['cancionero-cache-v65'\]/);

console.log('Director role-card visual contract tests passed.');
