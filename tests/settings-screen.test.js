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
assert.match(html, /let touchStartInSettings = false;/);
assert.match(html, /touchStartInSettings = !!\\(startTarget && startTarget\\.closest\\('#settings-view'\\)\\)/);
assert.match(html, /const startedInSettings = touchStartInSettings;[\\s\\S]*touchStartInSettings = false/);
assert.match(html, /const isSettingsViewVisible = settingsScreen && !settingsScreen\\.hidden;[\\s\\S]*if \\(isSettingsViewVisible && startedInSettings && edgeBackSwipe\\) \\{\\s*switchMainView\\('songs'\\);/);
assert.match(html, /document\\.addEventListener\\('touchcancel'/);
assert.match(sw, /const CACHE_NAME = ['"]cancionero-lab-cache-v154['"]/);

console.log('Settings screen navigation and control-preservation tests passed.');
