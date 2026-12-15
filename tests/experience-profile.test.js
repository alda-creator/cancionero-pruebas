const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');

for (const required of [
  'id="experience-onboarding"',
  'id="experience-onboarding-title"',
  'data-experience="reader"',
  'data-experience="musician"',
  "selectExperienceProfile('reader')",
  "selectExperienceProfile('musician')",
  "const EXPERIENCE_PROFILE_KEY = 'cancionero_lab_experience_profile'",
  'function applyExperienceProfile(profile)',
  'function initializeExperienceProfile()',
  'function openExperienceProfilePicker()',
  'onclick="openExperienceProfilePicker()"',
  'Cambiar experiencia',
  'body.experience-reader #song-content .chord-line',
  'body.experience-reader #live-body .chord-line',
  'body.experience-reader #open-chord-library-button',
  'Mi Set y Director estarán disponibles en ambas.'
]) {
  assert.ok(html.includes(required), 'Falta el contrato de experiencia: ' + required);
}
assert.ok(html.includes("localStorage.getItem('cancionero_lab_song_set') !== null"));
assert.ok(html.includes("localStorage.getItem('cancionero_lab_notation') !== null"));
assert.ok(html.includes("localStorage.setItem(EXPERIENCE_PROFILE_KEY, 'musician')"));
assert.ok(html.includes('id="app-version-label" class="app-version">v1.6.64 · Experiencia Lectura y Músico · (PRUEBAS)</div>'));
assert.match(sw, /const CACHE_NAME = ['"]cancionero-lab-cache-v162['"]/);
assert.ok(!html.includes('data-sync-role="reader"'), 'Lectura no debe convertirse en un rol de sincronización.');
assert.ok(!html.includes('body.experience-reader .role-card[data-sync-role="musician"]'), 'El perfil Lectura no debe ocultar el rol de sala Músico.');
assert.ok(html.includes("summary.textContent = normalized === 'reader'"), 'El resumen de Ajustes debe reflejar el perfil elegido.');
assert.ok(!html.includes('data-sync-role="experience-musician"'), 'El perfil Músico no debe duplicar el rol Músico de sala.');


// La experiencia Lectura usa tipografía proporcional solo en su propia vista.
// Los nodos y offsets musicales se conservan; los acordes quedan ocultos por CSS.
for (const selector of [
  'body.experience-reader #song-content .structured-chord',
  'body.experience-reader #live-body .structured-chord',
  'body.experience-reader #song-content .structured-word-unit',
  'body.experience-reader #live-body .structured-word-unit',
  'body.experience-reader #song-content .structured-line-pair',
  'body.experience-reader #live-body .structured-line-pair',
  'body.experience-reader #song-content .text-line',
  'body.experience-reader #live-body .text-line'
]) {
  assert.ok(html.includes(selector), 'Falta el estilo aislado de Lectura: ' + selector);
}
assert.ok(html.includes('font-size:clamp(18px,4.6vw,20px)'), 'La lectura debe usar un tamaño fluido y legible.');
assert.ok(html.includes('line-height:1.78'), 'La lectura debe tener interlineado amplio.');
const structuredRenderer = html.slice(html.indexOf('function appendWrappedStructuredRow'), html.indexOf('function ', html.indexOf('function appendWrappedStructuredRow') + 10));
assert.ok(structuredRenderer.includes('window.ChordModel.layoutChordRow(lyric, chords, symbolFor)'), 'El renderizado musical debe conservar el cálculo original de posiciones.');
assert.ok(structuredRenderer.includes('chord.style.left = localOffset + \'ch\''), 'El anclaje visual de acordes debe permanecer intacto.');

console.log('Experience onboarding and profile contract tests passed.');
