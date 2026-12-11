const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

for (const id of ['dashboard-cloud-state', 'dashboard-sync-state', 'dashboard-room-state']) {
  assert.ok(html.includes('id="' + id + '"'), 'Debe existir el indicador ' + id + '.');
}
for (const id of ['header-account-button', 'header-account-photo', 'header-account-initials']) {
  assert.ok(html.includes('id="' + id + '"'), 'Debe existir el control ' + id + '.');
}
assert.ok(html.includes('Canta · Comparte · Adora'));
assert.ok(html.includes('¡Bienvenido, Director!'));
assert.ok(html.includes('.dashboard-status-strip'));
assert.ok(html.includes('.mode-view::before,.mode-view::after'));
assert.match(html, /@media \\(min-width:681px\\) and \\(max-width:900px\\)/);
assert.match(html, /@media \\(max-width:380px\\)/);
assert.match(html, /grid-template-columns:repeat\\(2,minmax\\(0,1fr\\)\\)/);
assert.match(html, /env\\(safe-area-inset-right,0px\\)/);
assert.match(html, /\.role-card:last-child \\{ grid-column:1 \\/ -1; \\}/);
assert.match(html, /function renderDashboardStatus\(\)/);
assert.match(html, /navigator\.onLine/);
assert.match(html, /readPendingFirestoreSync\(\)\.length/);
assert.match(html, /songsCollection && firebaseAuthenticated/);
assert.match(html, /firebaseAuthError/);
assert.match(html, /musicianConns\.filter\(conn => conn && conn\.open/);
assert.match(html, /projectionConns\.filter\(conn => conn && conn\.open/);
assert.match(html, /function updateSyncStatus\(\)[\s\S]*renderDashboardStatus\(\)/);
assert.match(html, /function setSyncStatus\(message, color\)[\s\S]*renderDashboardStatus\(\)/);
assert.match(html, /headerPhoto\.src = googlePhotoURL/);
assert.match(html, /headerInitials\.textContent/);
for (const asset of ['role-director.svg', 'role-musician.svg', 'role-projection.svg']) {
  assert.ok(sw.includes('./assets/' + asset), 'El Service Worker debe precargar ' + asset + ' para uso offline.');
}
assert.match(sw, /cancionero-lab-cache-v\d+/);
console.log('Home dashboard status tests passed.');
