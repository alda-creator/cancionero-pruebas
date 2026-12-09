const fs = require('fs');
const assert = require('assert');

const html = fs.readFileSync('index.html', 'utf8');

function section(start, end) {
  const from = html.indexOf(start);
  assert(from >= 0, `No se encontró: ${start}`);
  const to = html.indexOf(end, from + start.length);
  assert(to > from, `No se encontró el final de: ${start}`);
  return html.slice(from, to);
}

// Los controles manuales desaparecen: el bloqueo es automático y contextual.
assert(!html.includes('screen-wake-lock-btn'), 'No debe existir el botón del visor.');
assert(!html.includes('live-screen-wake-lock-btn'), 'No debe existir el botón de En Vivo.');
assert(!html.includes('toggleScreenWakeLock'), 'No debe quedar el control manual.');

// La apertura normal y la apertura de En Vivo solicitan el bloqueo al entrar
// en lectura, en el mismo flujo de interacción cuando este existe.
const openSong = section('function openSong(id', '// NAVEGACIÓN EXCLUSIVA');
assert(openSong.includes("document.getElementById('song-viewer').style.display = 'block'"));
assert(openSong.includes('enableAutomaticScreenWakeLock();'));

const liveView = section('function openLiveView()', 'function closeLiveView()');
assert(liveView.includes("liveScreen.style.display = 'flex'"));
assert(liveView.includes('enableAutomaticScreenWakeLock();'));

// Al salir de lectura o entrar al editor se libera el bloqueo.
const showList = section('function showList()', 'async function deleteCurrentSong()');
assert(showList.includes('disableScreenWakeLock();'));

const openEditor = section('function openEditor()', 'function editCurrentSong()');
assert(openEditor.includes('disableScreenWakeLock();'));

const editStart = html.indexOf('function editCurrentSong()');
assert(editStart >= 0);
const editSong = html.slice(editStart, editStart + 1800);
assert(editSong.includes('disableScreenWakeLock();'));

// Volver de En Vivo al visor sigue siendo lectura: no debe liberar el bloqueo.
const closeLive = section('function closeLiveView()', 'function showList()');
assert(!closeLive.includes('disableScreenWakeLock();'));

// La API se solicita automáticamente y se recupera al volver a primer plano
// o en la siguiente interacción si Safari exige activación del usuario.
assert(html.includes("navigator.wakeLock.request('screen')"));
assert(html.includes("document.addEventListener('visibilitychange'"));
assert(html.includes("document.addEventListener('pointerdown'"));
const wakeRequest = section('async function requestScreenWakeLock()', 'function disableScreenWakeLock()');
assert(wakeRequest.includes("error.name === 'NotAllowedError'"));
assert(!wakeRequest.includes('screenWakeLockEnabled = false'), 'Un rechazo temporal no debe desactivar la función.');
assert(html.includes('v1.6.7 · Proyección sigue el último bloque · (PRUEBAS)'));

console.log('Automatic screen wake lock checks passed.');
