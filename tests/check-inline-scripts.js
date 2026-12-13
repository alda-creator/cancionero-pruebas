'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const { assertLabVersionLabel, assertLabCacheVersion } = require('./lab-version-contract');

const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/.test(match[1]));

if (!scripts.length) {
  throw new Error('No se encontraron bloques JavaScript inline en index.html');
}

scripts.forEach((match, index) => {
  new vm.Script(match[2], { filename: 'index.html:inline-script-' + (index + 1) });
});

console.log('✓ sintaxis JavaScript: ' + scripts.length + ' bloque(s) inline');

const serviceWorker = fs.readFileSync('sw.js', 'utf8');
assertLabCacheVersion(serviceWorker);
assertLabVersionLabel(html);
new vm.Script(serviceWorker, { filename: 'sw.js' });
console.log('✓ sintaxis del Service Worker');

const editorStart = html.indexOf('function renderStructuredEditor()');
const editorEnd = html.indexOf('\n  function ', editorStart + 1);
if (editorStart < 0 || editorEnd < 0) {
  throw new Error('No se pudo localizar renderStructuredEditor para verificar su recorrido de filas');
}
const editorSource = html.slice(editorStart, editorEnd);
if (!/block\.rows\.forEach\(\(row,\s*rowIndex\)\s*=>/.test(editorSource)) {
  throw new Error('renderStructuredEditor debe declarar rowIndex en el recorrido que lo utiliza');
}
console.log('✓ rowIndex declarado en el recorrido de filas del editor estructurado');
if (!editorSource.includes("structured-row-actions-toggle") ||
    !editorSource.includes("applyStructuredSplitAtRow(row.id, label)")) {
  throw new Error('La división de secciones debe estar disponible desde el menú contextual del renglón');
}
if (!html.includes('.structured-row-actions-menu[hidden]')) {
  throw new Error('El menú contextual por renglón debe permanecer oculto por defecto');
}
console.log('✓ menú contextual de sección por renglón y oculto por defecto');
if (!editorSource.includes("data-row-split-id") ||
    !editorSource.includes("applyStructuredSplitAtRow(splitOption.dataset.rowSplitId, splitOption.dataset.rowSplitLabel)")) {
  throw new Error('La división contextual debe delegar la acción al manejador del editor');
}
console.log('✓ las opciones contextuales delegan la división desde el renglón correcto');



const splitStart = html.indexOf('function applyStructuredSplitAtRow(rowId, nextLabel)');
const splitEnd = html.indexOf('function reorderStructuredDraftBlock', splitStart + 1);
if (splitStart < 0 || splitEnd < 0) {
  throw new Error('No se pudo localizar applyStructuredSplitAtRow para verificar la división contextual');
}
const splitSource = html.slice(splitStart, splitEnd);
if (!/const draft = ensureStructuredDraft\(\)/.test(splitSource) ||
    !/splitBlockAtRow\(draft, sourceBlock\.id, rowId, nextLabel\)/.test(splitSource)) {
  throw new Error('La división contextual debe recuperar el borrador con ensureStructuredDraft antes de dividir');
}
console.log('✓ división contextual recupera el mismo borrador que + Sección');

// Contrato estructural del primer rediseño adaptable del catálogo.
for (const required of [
  'class="catalog-layout"',
  'class="catalog-main"',
  'class="catalog-search-row"',
  'aria-label="Catálogo de canciones"',
  '#catalog-layout { grid-template-columns:minmax(0,1fr); }',
  `.container:has(> #list-view:not([style*="display: none"])) { max-width:900px; }`,
  '@media (max-width: 639px)',
  '#song-editor {',
  '#song-editor .structured-editor-block-card',
  '#song-editor #save-song-button',
  'aria-label="Título de la canción"',
  'aria-label="Autor o grupo (opcional)"',
]) {
  if (!html.includes(required)) throw new Error('Falta el contrato responsive del catálogo: ' + required);
}
for (const id of [
  'connection-status','pending-sync','account-status','google-signin-btn',
  'auth-diagnostic','backup-panel','backup-export-button','backup-file-input',
  'backup-status','backup-restore-button','director-tools-panel','open-chord-library-button','chord-library','chord-library-search','chord-library-list','director-panel','sync-role-select',
  'director-controls','room-code-display','musician-controls','musician-roster',
  'sync-status-msg','tab-all','tab-set','catalog-filters','catalog-filter-all',
  'catalog-filter-hymns','catalog-filter-choruses','search-input','song-container'
]) {
  const count = [...html.matchAll(new RegExp('id="' + id + '"', 'g'))].length;
  if (count !== 1) throw new Error('El elemento #' + id + ' debe existir exactamente una vez; encontrado: ' + count);
}
console.log('✓ estructura responsive del catálogo y conservación de controles existentes');

const switchTabStart = html.indexOf('function switchTab(tab)');
const switchTabEnd = html.indexOf('function filterCatalog(filter)', switchTabStart);
const switchTabSource = html.slice(switchTabStart, switchTabEnd);
if (!switchTabSource.includes("setAttribute('aria-selected'")) {
  throw new Error('El estado accesible de las pestañas debe actualizarse al cambiar entre Todas y Mi Set');
}
const catalogFilterStart = html.indexOf('function filterCatalog(filter)');
const catalogFilterEnd = html.indexOf('function toggleSetItem', catalogFilterStart);
const catalogFilterSource = html.slice(catalogFilterStart, catalogFilterEnd);
if (!catalogFilterSource.includes("setAttribute('aria-pressed'")) {
  throw new Error('El estado accesible de los filtros del catálogo debe actualizarse al seleccionarlos');
}
console.log('✓ estados accesibles de pestañas y filtros');

// Contrato visual y de interacción de Mi Set como espacio de repertorio.
for (const required of [
  'id="set-view-context"',
  'Organiza las canciones para el próximo culto. Mantén presionada el asa de cada canción para cambiar el orden del repertorio.',
  'id="set-view-title"',
  'id="set-view-count"',
  'class="set-view-context"',
  "position.className = 'song-card-position'",
  'catalogMain.classList.toggle(\'is-set-view\', tab === \'set\')',
  "setContext.hidden = tab !== 'set'",
  'String(songSetIds.indexOf(song.id) + 1)',
  "actions.className = 'song-card-actions'",
  "empty.className = 'catalog-empty-state'",
  "title.textContent = 'Tu Mi Set está vacío'",
  "title.textContent = 'No encontramos coincidencias'",
  "resultCount.textContent = count + ' ' + noun",
  "setButton.setAttribute('aria-pressed', String(inSet))",
  "const nextPosition = songSetIds.indexOf(card.dataset.id) + 1",
  "position.setAttribute('aria-label', 'Posición ' + nextPosition + ' del repertorio')"
]) {
  if (!html.includes(required)) throw new Error('Falta el contrato de Mi Set: ' + required);
}
if (!switchTabSource.includes("classList.toggle('is-set-view'")) {
  throw new Error('Mi Set debe activar su propia presentación al seleccionar la pestaña');
}
console.log('✓ Mi Set: encabezado contextual, contador, posición y control de arrastre');


// Contrato de navegación: Ajustes es una pantalla real y sustituye al menú duplicado.
for (const required of [
  'id="catalog-layout"', 'id="mode-view"', 'id="mode-title"',
  'id="settings-view"', 'id="settings-title"',
  'id="header-account-button"', 'id="account-status"', 'id="google-signin-btn"',
  'id="auth-diagnostic"', 'id="theme-btn"', 'id="theme-icon"',
  'id="director-tools-panel"', 'id="open-chord-library-button"',
  'id="backup-panel"', 'id="backup-export-button"', 'id="backup-file-input"',
  'id="backup-restore-button"', 'id="app-version-label"',
  'class="role-cards"', 'data-sync-role="director"', 'data-sync-role="musician"',
  'data-sync-role="projection"', 'function chooseSyncRole(role)',
  'function openWorkspaceSettings()', 'function openWorkspaceBackup()',
  'function openWorkspaceChords()', 'function switchMainView(view)',
  'class="settings-grid"', 'class="settings-heading"', 'class="settings-card settings-account-card"',
  'Cuenta', 'Apariencia', 'Herramientas y respaldos', 'Acerca de Cancionero',
  'googleDisplayName', 'user.photoURL', 'googleProvider.displayName',
  'googleProvider.photoURL', 'account-status-identity', 'Cuenta Google',
  'Modo visitante · solo lectura', '← Volver a Canciones',
  'class="role-card-action"', 'Crear sala', 'Unirme a una sala', 'Abrir pantalla'
]) {
  if (!html.includes(required)) throw new Error('Falta el contrato de navegación y Ajustes: ' + required);
}
for (const obsolete of [
  'id="menu-toggle"', 'id="app-menu-overlay"', 'id="app-menu"',
  'class="menu-resources"', 'function openAppMenu()', 'function closeAppMenu()',
  'class="menu-button"'
]) {
  if (html.includes(obsolete)) throw new Error('La navegación duplicada debe desaparecer: ' + obsolete);
}
if (html.includes('id="main-tab-guide"') || html.includes('id="guide-view"') || html.includes('>⌁ Guía</button>')) {
  throw new Error('Guía no debe permanecer como sección de navegación principal');
}
if (html.includes('Abrir proyección</a>')) throw new Error('El enlace redundante Abrir proyección debe desaparecer');
const settingsStart = html.indexOf('<section id="settings-view"');
const toolsStart = html.indexOf('<section id="director-tools-panel"', settingsStart);
const modeStart = html.indexOf('<section id="mode-view"');
if (settingsStart < 0 || modeStart < 0 || toolsStart < settingsStart) {
  throw new Error('Cuenta, apariencia, herramientas y respaldos deben vivir dentro de Ajustes');
}
const toolsIdEnd = toolsStart + '<section id="director-tools-panel"'.length;
if (html.indexOf('id="director-tools-panel"', toolsIdEnd) !== -1) {
  throw new Error('Panel de herramientas duplicado');
}
if (!/function switchMainView\(view\)[\s\S]*const showSettings = view === 'settings'[\s\S]*settingsView\.hidden = !showSettings/.test(html)) {
  throw new Error('Ajustes debe ser una pantalla controlada por la navegación principal');
}
if (!/function openWorkspaceBackup\(\)[\s\S]*switchMainView\('settings'\)[\s\S]*backup\.open = true/.test(html)) {
  throw new Error('El acceso a respaldos debe abrir Ajustes y desplegar la sección correspondiente');
}
if (!/function openWorkspaceChords\(\)[\s\S]*switchMainView\('settings'\)[\s\S]*openChordLibrary\(\)/.test(html)) {
  throw new Error('El acceso al diccionario debe abrirse desde la pantalla Ajustes');
}
if (!/id="header-account-button"[^>]*onclick="openWorkspaceSettings\(\)"/.test(html)) {
  throw new Error('El acceso de cuenta del encabezado debe abrir la pantalla Ajustes');
}
if (!/data-workspace-nav="settings" onclick="openWorkspaceSettings\(\)"/.test(html)) {
  throw new Error('La navegación inferior debe abrir la pantalla Ajustes');
}
console.log('✓ navegación: Inicio, Mi Set, Buscar y Ajustes; cuenta, apariencia, recursos y respaldos integrados');
// Contrato del centro de Herramientas del Director: accesos agrupados sin duplicar lógica.
for (const required of [
  'id="director-tools-panel"',
  'aria-labelledby="director-tools-heading"',
  'id="open-chord-library-button"',
  'Diccionario de acordes',
  'Consulta acordes, variantes, fórmulas y notas.',
  'id="backup-panel"',
  'id="backup-export-button"',
  'id="backup-file-input"',
  'id="backup-restore-button"',
  'id="account-status"',
  'id="google-signin-btn"',
  'id="auth-diagnostic"',
  'role="dialog"',
  'aria-modal="true"',
  '.director-tool-card',
  '.director-tools-intro',
  'aria-modal="true"'
]) {
  if (!html.includes(required)) throw new Error('Falta el contrato de Herramientas del Director: ' + required);
}
if (html.includes('onclick="openChordLibrary()"') && (html.match(/onclick="openChordLibrary\(\)"/g)||[]).length !== 1) {
  throw new Error('El diccionario debe tener un único acceso desde Herramientas del Director');
}
console.log('✓ Herramientas del Director: diccionario y respaldo agrupados, accesibles y sin duplicar manejadores');

// El visor y el editor deben quedar fuera de #list-view; ocultar el catálogo no debe ocultarlos también.
const listOpen = html.indexOf('<div id="list-view">');
const listClose = html.indexOf('<!-- Cierra #list-view:', listOpen);
const viewerOpen = html.indexOf('<div id="song-viewer"');
const editorOpen = html.indexOf('<div id="song-editor"');
if (listOpen < 0 || listClose < 0 || viewerOpen < listClose || editorOpen < listClose) {
  throw new Error('El visor y el editor deben ser hermanos de #list-view, no hijos de su contenedor ocultable');
}
console.log('✓ visor y editor fuera del contenedor del catálogo');

// Contrato visual del visor adaptable: controles cómodos y reorganización móvil.
for (const required of [
  'class="song-viewer-topbar"',
  'class="song-viewer-topbar-actions"',
  'class="director-transpose-control controls-bar song-control-group song-transpose-group"',
  'class="controls-bar song-control-group song-reading-group"',
  'class="song-reading-speed"',
  'max-width:1100px',
  'max-width:920px',
  'min-height:42px',
  '@media (max-width: 639px)',
  'grid-template-columns:repeat(5,minmax(0,1fr))'
]) {
  if (!html.includes(required)) throw new Error('Falta el contrato responsive del visor: ' + required);
}
if (!/class="app-version">v\d+\.\d+\.\d+(?:\.\d+)? · .+ · \(PRUEBAS\)<\/div>/.test(html)) {
  throw new Error('La etiqueta de versión del laboratorio debe conservar su formato sin fijar un número concreto');
}
for (const id of ['song-viewer','song-title','current-key-display','song-author','scroll-toggle-btn','notation-btn','scroll-speed-display','song-content']) {
  const count = [...html.matchAll(new RegExp('id="' + id + '"', 'g'))].length;
  if (count !== 1) throw new Error('El control del visor #' + id + ' debe existir exactamente una vez; encontrado: ' + count);
}
console.log('✓ visor adaptable: jerarquía visual, controles táctiles y estructura conservada');

