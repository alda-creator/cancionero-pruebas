'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

const ids = [
  'settings-view', 'settings-title', 'header-account-button',
  'account-status', 'google-signin-btn', 'auth-diagnostic',
  'theme-btn', 'theme-icon', 'director-tools-panel',
  'open-chord-library-button', 'backup-panel', 'backup-export-button',
  'backup-download-link', 'backup-file-input', 'backup-status',
  'backup-restore-button', 'app-version-label'
];
for (const id of ids) {
  const count = [...html.matchAll(new RegExp('id="' + id + '"', 'g'))].length;
  assert.equal(count, 1, 'El control #' + id + ' debe existir exactamente una vez.');
}

assert.match(html, /<section id="settings-view" class="settings-view"[^>]*hidden/);
assert.match(html, /<h2 id="settings-title">Ajustes<\/h2>/);
assert.match(html, /<section id="settings-view"[\s\S]*id="account-status"[\s\S]*id="theme-btn"[\s\S]*id="director-tools-panel"[\s\S]*id="backup-panel"[\s\S]*id="app-version-label"[\s\S]*<\/section>\s*<\/div>\s*<\/div>/);
assert.match(html, /function switchMainView\(view\)[\s\S]*const showSettings = view === 'settings'[\s\S]*settingsView\.hidden = !showSettings/);
assert.match(html, /function openWorkspaceSettings\(\)[\s\S]*switchMainView\('settings'\)/);
assert.match(html, /function openWorkspaceBackup\(\)[\s\S]*switchMainView\('settings'\)[\s\S]*backup\.open = true/);
assert.match(html, /function openWorkspaceChords\(\)[\s\S]*switchMainView\('settings'\)[\s\S]*openChordLibrary\(\)/);
assert.match(html, /onclick="openWorkspaceSettings\(\)"[^>]*>\s*<span aria-hidden="true">⚙<\/span><small>Ajustes/);
assert.match(html, /id="header-account-button"[^>]*onclick="openWorkspaceSettings\(\)"/);
assert.match(html, /id="theme-btn"[^>]*onclick="toggleDarkMode\(\)"[^>]*aria-pressed="false"/);
assert.match(html, /function toggleDarkMode\(\)[\s\S]*themeButton\.setAttribute\('aria-pressed', String\(isLight\)\)/);
assert.ok(!html.includes('id="menu-toggle"'));
assert.ok(!html.includes('id="app-menu-overlay"'));
assert.ok(!html.includes('function openAppMenu()'));
assert.ok(!html.includes('class="menu-resources"'));
assert.ok(!html.includes('data-workspace-nav="backup"'));
assert.ok(!html.includes('data-workspace-nav="chords"'));
assert.match(html, /class="settings-card settings-tools-card"[\s\S]*Diccionario de acordes[\s\S]*Respaldo y restauración/);
assert.match(html, /class="settings-connection-note"[\s\S]*conexión, sincronización y sala/);
assert.match(html, /class="settings-card settings-info-card"[\s\S]*Información de la aplicación/);
assert.ok(html.includes('let touchStartInChordLibrary = false;'));
assert.ok(html.includes("const chordLibraryAtTouchStart = document.getElementById('chord-library');"));
assert.ok(html.includes("touchStartInChordLibrary = !!(chordLibraryAtTouchStart && chordLibraryAtTouchStart.style.display === 'block'"));
assert.ok(html.includes('const startedInChordLibrary = touchStartInChordLibrary;'));
assert.ok(html.includes('startedInChordLibrary && settingsEdgeBackSwipe'));
assert.match(html, /if \(isChordLibraryVisible && !isChordDiagramVisible && startedInChordLibrary && settingsEdgeBackSwipe\)\s*\{\s*closeChordLibrary\(\);\s*return;/);
assert.ok(html.includes('touchStartInChordLibrary = false;'));
assert.ok(html.includes('let touchStartInSettings = false;'));
assert.ok(html.includes("const settingsAtTouchStart = document.getElementById('settings-view');"));
assert.ok(html.includes("touchStartInSettings = !!(settingsAtTouchStart && !settingsAtTouchStart.hidden && touch.clientX <= 80);"));
assert.ok(html.includes('const edgeBackSwipe = touchStartX <= 35 && deltaX >= 70;'));
assert.ok(html.includes('const settingsEdgeBackSwipe = touchStartX <= 80 && deltaX >= 70;'));
assert.ok(html.includes('startedInSettings && settingsEdgeBackSwipe'));
assert.ok(html.includes('const startedInSettings = touchStartInSettings;'));
assert.ok(html.includes('const isSettingsViewVisible = settingsScreen && !settingsScreen.hidden;'));
const settingsBackGestureIndex = html.indexOf('if (isSettingsViewVisible && startedInSettings && settingsEdgeBackSwipe)');
const modeBackGestureIndex = html.indexOf('if (isModeViewVisible && edgeBackSwipe)');
assert.ok(settingsBackGestureIndex >= 0 && modeBackGestureIndex > settingsBackGestureIndex, 'El regreso desde Ajustes debe resolverse antes de los demás gestos de navegación.');
assert.ok(html.includes("document.addEventListener('touchcancel'"));
assert.ok(sw.includes("const CACHE_NAME = 'cancionero-lab-cache-v170'"));

// Buscador móvil: primer gesto limpia el texto; segundo gesto cierra el modo búsqueda.
assert.match(html, /id="search-clear-button"[^>]*aria-label="Borrar búsqueda"[^>]*onclick="clearSongSearch\(\)"[^>]*hidden/);
assert.match(html, /function updateSearchClearButton\(\)[\s\S]*clearButton\.hidden = searchInput\.value\.length === 0/);
assert.match(html, /function clearSongSearch\(restoreFocus = true\)[\s\S]*searchInput\.value = ''[\s\S]*renderCurrentTab\(\)[\s\S]*if \(restoreFocus\) searchInput\.focus/);
assert.match(html, /if \(edgeBackSwipe && hasSearchQuery\)[\s\S]*clearSongSearch\(false\)/);
assert.match(html, /function closeWorkspaceSearch\(\)[\s\S]*classList\.remove\('search-mode'\)/);
assert.match(html, /if \(edgeBackSwipe && hasSearchQuery\)[\s\S]*clearSongSearch\(false\)[\s\S]*if \(edgeBackSwipe && isSearchModeOpen\)[\s\S]*closeWorkspaceSearch\(\)/);
assert.match(html, /\.catalog-search-clear\[hidden\] \{ display:none; \}/);

console.log('Settings screen navigation and control-preservation tests passed.');

assert.match(html, /id="support-contact-card"[^>]*aria-label="Ayuda y comentarios"/);
assert.match(html, /id="whatsapp-help-general"[^>]*href="https:\/\/wa\.me\/52\d{10}\?text=/);
assert.match(html, /id="whatsapp-help-bug"/);
assert.match(html, /id="whatsapp-help-idea"/);
assert.match(html, /id="whatsapp-help-install"/);
