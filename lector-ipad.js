/* Lector clásico: JavaScript ES5, sin módulos ni SDK moderno de Firebase. */
(function (root) {
  'use strict';

  var PROJECT_ID = 'cancionero-pruebas';
  var COLLECTION = 'songs';
  var CACHE_KEY = 'cancionero_ipad_reader_catalog_v1';
  var THEME_KEY = 'cancionero_ipad_reader_theme_v1';
  var activeSongs = [];
  var visibleSongs = [];
  var activeFilter = 'all';
  var currentSongIndex = -1;
  var currentTransposeSteps = 0;
  var fontSize = 19;
  var requestInProgress = false;
  var autoScrollTimer = null;
  var autoScrollSpeed = 2;
  var readerRoomCode = '';
  var readerPollTimer = null;
  var readerPollInProgress = false;
  var readerLastSelectionVersion = '';
  var readerSessionToken = 0;
  var pendingRemoteSongId = null;

  function getSavedTheme() {
    try { if (root.localStorage && root.localStorage.getItem(THEME_KEY) === 'dark') return 'dark'; } catch (error) {}
    return 'light';
  }
  function saveTheme(theme) {
    try { if (!root.localStorage) return false; root.localStorage.setItem(THEME_KEY, theme === 'dark' ? 'dark' : 'light'); return true; } catch (error) { return false; }
  }
  function applyTheme(theme) {
    var dark = theme === 'dark';
    if (document.documentElement) document.documentElement.className = dark ? 'theme-dark' : '';
    if (document.body) document.body.className = dark ? 'theme-dark' : '';
    var button = document.getElementById('theme-toggle');
    if (button) { button.textContent = dark ? '☀ Tema claro' : '☾ Tema oscuro'; button.setAttribute('aria-pressed', dark ? 'true' : 'false'); }
  }
  function toggleTheme() {
    var next = getSavedTheme() === 'dark' ? 'light' : 'dark';
    saveTheme(next); applyTheme(next);
  }
  function stopAutoScroll() {
    if (autoScrollTimer !== null) { root.clearInterval(autoScrollTimer); autoScrollTimer = null; }
    var button = document.getElementById('auto-scroll-toggle');
    if (button) button.textContent = '▶ Iniciar auto-scroll';
  }
  function startAutoScroll() {
    if (autoScrollTimer !== null) { stopAutoScroll(); return; }
    var speedControl = document.getElementById('auto-scroll-speed');
    autoScrollSpeed = speedControl ? Math.max(1, Math.min(4, Number(speedControl.value) || 2)) : 2;
    var button = document.getElementById('auto-scroll-toggle');
    if (button) button.textContent = 'Ⅱ Pausar auto-scroll';
    autoScrollTimer = root.setInterval(function () {
      var current = root.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      var viewport = root.innerHeight || document.documentElement.clientHeight || 0;
      var height = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      if (current + viewport >= height - 2) { stopAutoScroll(); return; }
      root.scrollTo(0, current + autoScrollSpeed);
    }, 50);
  }

  function decodeValue(value) {
    if (!value || typeof value !== 'object') return value;
    if (Object.prototype.hasOwnProperty.call(value, 'stringValue')) return value.stringValue;
    if (Object.prototype.hasOwnProperty.call(value, 'integerValue')) return Number(value.integerValue);
    if (Object.prototype.hasOwnProperty.call(value, 'doubleValue')) return Number(value.doubleValue);
    if (Object.prototype.hasOwnProperty.call(value, 'booleanValue')) return value.booleanValue;
    if (Object.prototype.hasOwnProperty.call(value, 'nullValue')) return null;
    if (Object.prototype.hasOwnProperty.call(value, 'timestampValue')) return value.timestampValue;
    if (Object.prototype.hasOwnProperty.call(value, 'arrayValue')) {
      var values = value.arrayValue.values || [];
      return values.map(decodeValue);
    }
    if (Object.prototype.hasOwnProperty.call(value, 'mapValue')) {
      return decodeFields(value.mapValue.fields || {});
    }
    return value;
  }

  function decodeFields(fields) {
    var result = {};
    var key;
    for (key in fields) {
      if (Object.prototype.hasOwnProperty.call(fields, key)) result[key] = decodeValue(fields[key]);
    }
    return result;
  }

  function normalizeDocument(document) {
    var song = decodeFields(document.fields || {});
    var name = String(document.name || '');
    song.firestoreId = name.substring(name.lastIndexOf('/') + 1);
    if (!song.id) song.id = song.firestoreId;
    return song;
  }

  function getCatalogMeta(song) {
    if (!song || song.isOfficial !== true) return null;
    var official = song.officialCatalog || {};
    var source = song.source || {};
    var slug = String(official.slug || source.collectionSlug || '');
    var kind = String(official.kind || '').toLowerCase();
    if (!kind && slug.indexOf('dulces-alabanzas-2025') !== -1) kind = 'estribillero';
    if (!kind && slug.indexOf('himnario-id7') !== -1) kind = 'himnario';
    var number = Number(official.number || source.number);
    if ((kind !== 'estribillero' && kind !== 'himnario') || !number || number < 1) return null;
    return { kind: kind, number: number, slug: slug };
  }

  function compareSongs(a, b) {
    var ma = getCatalogMeta(a);
    var mb = getCatalogMeta(b);
    if (ma && !mb) return -1;
    if (!ma && mb) return 1;
    if (ma && mb) {
      if (ma.kind !== mb.kind) return ma.kind === 'estribillero' ? -1 : 1;
      if (ma.number !== mb.number) return ma.number - mb.number;
    }
    return String(a.title || '').localeCompare(String(b.title || ''));
  }

  function sortOfficialSongs(songs) {
    return songs.filter(function (song) { return !!getCatalogMeta(song); }).sort(compareSongs);
  }

  function requestJson(url) {
    return new Promise(function (resolve, reject) {
      if (typeof root.XMLHttpRequest !== 'undefined') {
        var xhr = new root.XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.timeout = 18000;
        xhr.onreadystatechange = function () {
          if (xhr.readyState !== 4) return;
          if (xhr.status >= 200 && xhr.status < 300) {
            try { resolve(JSON.parse(xhr.responseText)); }
            catch (error) { reject(new Error('La respuesta de Firebase no contiene JSON válido.')); }
          } else {
            reject(new Error('Firebase respondió con HTTP ' + xhr.status + '.'));
          }
        };
        xhr.onerror = function () { reject(new Error('No se pudo conectar con Firebase.')); };
        xhr.ontimeout = function () { reject(new Error('La conexión con Firebase tardó demasiado.')); };
        xhr.send(null);
        return;
      }
      if (typeof root.fetch === 'function') {
        root.fetch(url).then(function (response) {
          if (!response.ok) throw new Error('Firebase respondió con HTTP ' + response.status + '.');
          return response.json();
        }).then(resolve, reject);
        return;
      }
      reject(new Error('Este navegador no dispone de una conexión HTTP compatible.'));
    });
  }

  function fetchOfficialCatalog() {
    var base = 'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID +
      '/databases/(default)/documents/' + COLLECTION + '?pageSize=1000';
    var all = [];
    function readPage(url) {
      return requestJson(url).then(function (payload) {
        var docs = payload.documents || [];
        docs.forEach(function (doc) { all.push(normalizeDocument(doc)); });
        if (payload.nextPageToken) {
          return readPage(base + '&pageToken=' + encodeURIComponent(payload.nextPageToken));
        }
        return sortOfficialSongs(all);
      });
    }
    return readPage(base);
  }

  var CACHE_DB_NAME = 'cancionero-ipad-reader';
  var CACHE_DB_VERSION = 1;
  var CACHE_STORE = 'catalog';

  function openCacheDb() {
    return new Promise(function (resolve, reject) {
      if (!root.indexedDB || typeof root.indexedDB.open !== 'function') {
        reject(new Error('IndexedDB no está disponible.'));
        return;
      }
      var request;
      try { request = root.indexedDB.open(CACHE_DB_NAME, CACHE_DB_VERSION); }
      catch (error) { reject(error); return; }
      request.onupgradeneeded = function () {
        var db = request.result;
        if (!db.objectStoreNames.contains(CACHE_STORE)) db.createObjectStore(CACHE_STORE, { keyPath: 'id' });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error || new Error('No se pudo abrir el almacenamiento local.')); };
      request.onblocked = function () { reject(new Error('El almacenamiento local está bloqueado por otra pestaña.')); };
    });
  }

  function writeIndexedCache(songs) {
    return openCacheDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var transaction;
        try {
          transaction = db.transaction([CACHE_STORE], 'readwrite');
          transaction.objectStore(CACHE_STORE).put({
            id: 'official',
            savedAt: new Date().toISOString(),
            songs: songs
          });
        } catch (error) {
          db.close();
          reject(error);
          return;
        }
        transaction.oncomplete = function () { db.close(); resolve(true); };
        transaction.onerror = function () { db.close(); reject(transaction.error || new Error('No se pudo guardar el catálogo en IndexedDB.')); };
        transaction.onabort = function () { db.close(); reject(transaction.error || new Error('Se canceló el guardado del catálogo.')); };
      });
    });
  }

  function readIndexedCache() {
    return openCacheDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var request;
        try { request = db.transaction([CACHE_STORE], 'readonly').objectStore(CACHE_STORE).get('official'); }
        catch (error) { db.close(); reject(error); return; }
        request.onsuccess = function () {
          var record = request.result;
          db.close();
          resolve(record && Array.isArray(record.songs) && record.songs.length ? sortOfficialSongs(record.songs) : null);
        };
        request.onerror = function () { db.close(); reject(request.error || new Error('No se pudo leer el catálogo local.')); };
      });
    });
  }

  function readLegacyCache() {
    try {
      if (!root.localStorage) return null;
      var raw = root.localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.songs) || !parsed.songs.length) return null;
      return sortOfficialSongs(parsed.songs);
    } catch (error) {
      return null;
    }
  }

  function saveCache(songs) {
    return writeIndexedCache(songs).then(function () {
      return true;
    }).catch(function () {
      try {
        if (!root.localStorage) return false;
        root.localStorage.setItem(CACHE_KEY, JSON.stringify({
          savedAt: new Date().toISOString(),
          songs: songs
        }));
        return true;
      } catch (error) {
        return false;
      }
    });
  }

  function readCache() {
    return readIndexedCache().then(function (songs) {
      return songs || readLegacyCache();
    }).catch(function () {
      return readLegacyCache();
    });
  }

  function setStatus(message, state) {
    var el = document.getElementById('connection-status');
    if (!el) return;
    el.className = 'connection-status' + (state ? ' ' + state : '');
    el.textContent = message;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/&/g, '&amp;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function numberLabel(song) {
    var meta = getCatalogMeta(song);
    return meta ? String(meta.number) : '';
  }

  function collectionLabel(song) {
    var meta = getCatalogMeta(song);
    if (!meta) return 'Cancionero';
    return meta.kind === 'estribillero' ? 'Dulces Alabanzas · Estribillero' : 'Himnario ID7';
  }

  function getSearchText(song) {
    return [song.title, song.author, song.rawText, numberLabel(song)].join(' ').toLowerCase();
  }

  function applyFilter() {
    var query = String(document.getElementById('song-search').value || '').toLowerCase().replace(/^\s+|\s+$/g, '');
    visibleSongs = activeSongs.filter(function (song) {
      var meta = getCatalogMeta(song);
      if (activeFilter !== 'all' && (!meta || meta.kind !== activeFilter)) return false;
      return !query || getSearchText(song).indexOf(query) !== -1;
    });
    renderList();
  }

  function renderList() {
    var list = document.getElementById('song-list');
    var summary = document.getElementById('catalog-summary');
    var empty = document.getElementById('empty-state');
    var html = '';
    visibleSongs.forEach(function (song) {
      var index = activeSongs.indexOf(song);
      html += '<button type="button" class="song-card" data-song-index="' + index + '">' +
        '<span class="song-number">' + escapeHtml(numberLabel(song)) + '</span>' +
        '<span class="song-card-copy"><span class="song-card-title">' + escapeHtml(song.title || 'Sin título') +
        '</span><span class="song-card-author">' + escapeHtml(song.author || collectionLabel(song)) + '</span></span></button>';
    });
    list.innerHTML = html;
    summary.textContent = visibleSongs.length + ' canciones · ' + activeSongs.length + ' oficiales disponibles';
    empty.hidden = visibleSongs.length !== 0;
  }

  function chordName(chord) {
    return String(chord.root || '') + String(chord.quality || '') + (chord.bass ? '/' + chord.bass : '');
  }

  var CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var ENHARMONIC_NOTES = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#', Cb: 'B', Fb: 'E', 'E#': 'F', 'B#': 'C' };
  var LATIN_NOTES = { DO: 'C', RE: 'D', MI: 'E', FA: 'F', SOL: 'G', LA: 'A', SI: 'B' };
  var CHORD_SUFFIX_PATTERN = /^(?:(?:maj|min|m|-|dim|°|ø|aug|\+|sus(?:2|4)?|add|M)?(?:2|4|5|6|7|9|11|13)?(?:sus(?:2|4)?)?(?:add(?:2|4|9|11|13))?(?:b5|#5|b9|#9|#11|b13)?(?:\((?:b|#)?(?:5|9|11|13)(?:,(?:b|#)?(?:5|9|11|13))*\))?)$/i;

  function parseChordNote(value) {
    if (typeof value !== 'string' || !value) return null;
    var token = value.replace(/^\s+|\s+$/g, '');
    var names = ['SOL', 'DO', 'RE', 'MI', 'FA', 'LA', 'SI'];
    var i;
    for (i = 0; i < names.length; i++) {
      if (token.toUpperCase().indexOf(names[i]) !== 0) continue;
      var rest = token.substring(names[i].length);
      var accidental = /^[#b]/i.test(rest) ? rest.charAt(0) : '';
      var suffix = rest.substring(accidental ? 1 : 0);
      var latinRoot = LATIN_NOTES[names[i]] + accidental;
      var canonicalLatin = ENHARMONIC_NOTES[latinRoot] || latinRoot;
      if (!/^[A-G](?:#|b)?$/.test(canonicalLatin) || !CHORD_SUFFIX_PATTERN.test(suffix)) return null;
      return { root: canonicalLatin, suffix: suffix };
    }
    var match = token.match(/^([A-G])([#b]?)(.*)$/i);
    if (!match) return null;
    var root = match[1].toUpperCase() + match[2];
    root = ENHARMONIC_NOTES[root] || root;
    if (!/^[A-G](?:#|b)?$/.test(root) || !CHORD_SUFFIX_PATTERN.test(match[3] || '')) return null;
    return { root: root, suffix: match[3] || '' };
  }

  function transposeNote(note, steps) {
    var parsed = parseChordNote(note);
    if (!parsed) return note;
    var normalized = ENHARMONIC_NOTES[parsed.root] || parsed.root;
    var index = CHROMATIC_NOTES.indexOf(normalized);
    if (index < 0) return note;
    var shift = Number(steps) || 0;
    index = ((index + shift) % 12 + 12) % 12;
    return CHROMATIC_NOTES[index] + parsed.suffix;
  }

  function transposeChordSymbol(symbol, steps) {
    if (typeof symbol !== 'string' || !Number(steps)) return symbol;
    var value = symbol.replace(/^\s+|\s+$/g, '');
    var parts = value.split('/');
    if (parts.length > 2) return symbol;
    var main = parseChordNote(parts[0]);
    if (!main) return symbol;
    var bass = '';
    if (parts.length === 2) {
      if (/^(?:6|7|9)$/.test(main.suffix) && parts[1] === '9') {
        main.suffix += '/9';
      } else {
        var parsedBass = parseChordNote(parts[1]);
        if (!parsedBass || parsedBass.suffix) return symbol;
        bass = '/' + transposeNote(parsedBass.root, steps);
      }
    }
    return transposeNote(main.root, steps) + main.suffix + bass;
  }

  function transposeRawText(rawText, steps) {
    return String(rawText || '').split('\n').map(function (line) {
      var tokens = line.split(/(\s+|\|+)/);
      var found = 0;
      var valid = true;
      tokens.forEach(function (token, index) {
        if (!token || /^\s+$/.test(token) || /^\|+$/.test(token)) return;
        var translated = transposeChordSymbol(token, steps);
        if (translated === token) {
          valid = false;
          return;
        }
        tokens[index] = translated;
        found++;
      });
      return valid && found ? tokens.join('') : line;
    }).join('\n');
  }

  function transposeLabel(steps) {
    if (!steps) return 'Original';
    var amount = Math.abs(steps);
    var unit = amount === 1 ? '½ tono' : (amount === 2 ? '1 tono' : amount + ' semitonos');
    return (steps > 0 ? '+' : '−') + unit;
  }

  function updateTransposeDisplay(song) {
    var keyElement = document.getElementById('song-key');
    if (!keyElement) return;
    var originalKey = song && song.originalKey ? String(song.originalKey) : '';
    if (originalKey) {
      keyElement.textContent = 'Tonalidad: ' + transposeChordSymbol(originalKey, currentTransposeSteps);
      if (currentTransposeSteps) keyElement.textContent += ' · ' + transposeLabel(currentTransposeSteps);
    } else {
      keyElement.textContent = currentTransposeSteps
        ? 'Transposición: ' + transposeLabel(currentTransposeSteps)
        : 'Canción con acordes';
    }
    var reset = document.getElementById('transpose-reset');
    if (reset) reset.disabled = currentTransposeSteps === 0;
  }

  function changeTranspose(steps) {
    if (currentSongIndex < 0 || !activeSongs[currentSongIndex]) return;
    currentTransposeSteps += steps;
    var song = activeSongs[currentSongIndex];
    var scrollPosition = root.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    renderSongContent(song);
    updateTransposeDisplay(song);
    root.scrollTo(0, scrollPosition);
  }

  function resetTranspose() {
    if (!currentTransposeSteps) return;
    changeTranspose(-currentTransposeSteps);
  }

  function renderStructured(song) {
    var structured = song.structuredContent;
    if (!structured || !Array.isArray(structured.blocks)) return false;
    var html = '';
    structured.blocks.forEach(function (block) {
      html += '<section class="song-block">';
      if (block.label) html += '<div class="song-block-title">' + escapeHtml(block.label) + '</div>';
      (block.rows || []).forEach(function (row) {
        var chords = (row.chords || []).slice().sort(function (a, b) {
          return Number(a.position && a.position.offset || 0) - Number(b.position && b.position.offset || 0);
        });
        var chordHtml = '';
        chords.forEach(function (chord) {
          var offset = Number(chord.position && chord.position.offset || 0);
          if (offset < 0) offset = 0;
          chordHtml += '<span style="left:' + (offset * 0.61) + 'em">' + escapeHtml(transposeChordSymbol(chordName(chord), currentTransposeSteps)) + '</span>';
        });
        html += '<div class="song-row">';
        html += '<div class="song-row-chords">' + chordHtml + '</div>';
        html += '<div class="song-row-lyric">' + escapeHtml(row.lyric || ' ') + '</div>';
        html += '</div>';
      });
      html += '</section>';
    });
    document.getElementById('song-content').innerHTML = html;
    return true;
  }

  function renderSongContent(song) {
    var container = document.getElementById('song-content');
    container.style.fontSize = fontSize + 'px';
    if (renderStructured(song)) return;
    if (typeof song.rawText === 'string' && song.rawText) {
      container.innerHTML = '<pre class="song-raw">' + escapeHtml(transposeRawText(song.rawText, currentTransposeSteps)) + '</pre>';
      return;
    }
    container.innerHTML = '<p>Esta canción no contiene texto legible en el formato disponible.</p>';
  }

  function findSongIndexById(songId, songs) {
    var requestedId = String(songId || '');
    var list = Array.isArray(songs) ? songs : activeSongs;
    var i;
    for (i = 0; i < list.length; i++) {
      if (String(list[i].id || '') === requestedId ||
          String(list[i].firestoreId || '') === requestedId) return i;
    }
    return -1;
  }

  function openSongById(songId) {
    var requestedId = String(songId || '');
    if (!requestedId) return false;
    if (!activeSongs.length) {
      pendingRemoteSongId = requestedId;
      return true;
    }
    var index = findSongIndexById(requestedId, activeSongs);
    if (index < 0) {
      setReaderRoomStatus('La canción solicitada no está disponible en el catálogo de este iPad.', 'warning');
      return false;
    }
    pendingRemoteSongId = null;
    openSong(index);
    setReaderRoomStatus('Siguiendo al Director · sala ' + readerRoomCode, 'connected');
    return true;
  }

  function applyPendingRemoteSong() {
    if (pendingRemoteSongId && activeSongs.length) openSongById(pendingRemoteSongId);
  }

  function openSong(index) {
    if (index < 0 || index >= activeSongs.length) return;
    stopAutoScroll();
    currentSongIndex = index;
    currentTransposeSteps = 0;
    var song = activeSongs[index];
    document.getElementById('catalog-screen').hidden = true;
    document.getElementById('song-screen').hidden = false;
    document.getElementById('song-collection').textContent = collectionLabel(song) + ' · ' + numberLabel(song);
    document.getElementById('song-title').textContent = song.title || 'Sin título';
    document.getElementById('song-meta').textContent = song.author || '';
    updateTransposeDisplay(song);
    renderSongContent(song);
    document.getElementById('previous-song').disabled = index <= 0;
    document.getElementById('next-song').disabled = index >= activeSongs.length - 1;
    root.scrollTo(0, 0);
  }

  function setReaderRoomStatus(message, state) {
    var status = document.getElementById('room-status');
    if (!status) return;
    status.className = 'room-status' + (state ? ' ' + state : '');
    status.textContent = message;
  }

  function normalizeReaderSelection(payload, roomCode) {
    if (!payload || !payload.fields) return null;
    var fields = decodeFields(payload.fields);
    var requestedRoom = String(roomCode || '').toUpperCase();
    var documentRoom = String(fields.roomCode || '').toUpperCase();
    var songId = String(fields.songId || '');
    if (!/^[A-Z0-9]{4}$/.test(requestedRoom) || documentRoom !== requestedRoom) return null;
    if (!/^[A-Za-z0-9_-]{1,160}$/.test(songId)) return null;
    return { songId: songId, version: String(payload.updateTime || fields.updatedAt || '') };
  }

  function fetchReaderSelection(code) {
    return new Promise(function (resolve, reject) {
      if (typeof root.XMLHttpRequest === 'undefined') {
        reject(new Error('Este navegador no dispone de una conexión HTTP compatible.'));
        return;
      }
      var url = 'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID +
        '/databases/(default)/documents/ipadReaderSelections/' + encodeURIComponent(code);
      var xhr = new root.XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.timeout = 12000;
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        if (xhr.status === 404) { resolve(null); return; }
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText)); }
          catch (error) { reject(new Error('La respuesta de seguimiento no contiene JSON válido.')); }
        } else {
          var detail = '';\n          try { var errorPayload = JSON.parse(xhr.responseText || '{}'); detail = errorPayload.error && errorPayload.error.message ? ' · ' + errorPayload.error.message : ''; } catch (error) {}\n          reject(new Error('HTTP ' + xhr.status + detail));
        }
      };
      xhr.onerror = function () { reject(new Error('No se pudo consultar el canal de seguimiento.')); };
      xhr.ontimeout = function () { reject(new Error('La consulta de seguimiento tardó demasiado.')); };
      xhr.send(null);
    });
  }

  function pollReaderSelection(token) {
    if (token !== readerSessionToken || !readerRoomCode || readerPollInProgress) return;
    readerPollInProgress = true;
    fetchReaderSelection(readerRoomCode).then(function (payload) {
      if (token !== readerSessionToken) return;
      if (!payload) {
        if (readerLastSelectionVersion) {
          readerLastSelectionVersion = '';
          setReaderRoomStatus('El Director cerró la sala o no hay una selección activa. Esperando…', 'warning');
        } else {
          setReaderRoomStatus('Esperando la primera selección del Director · sala ' + readerRoomCode, '');
        }
        return;
      }
      var selection = normalizeReaderSelection(payload, readerRoomCode);
      if (!selection) {
        setReaderRoomStatus('La selección recibida no es válida para esta sala.', 'warning');
        return;
      }
      setReaderRoomStatus('Canal conectado · siguiendo al Director · sala ' + readerRoomCode, 'connected');
      if (selection.version && selection.version !== readerLastSelectionVersion) {
        readerLastSelectionVersion = selection.version;
        openSongById(selection.songId);
      }
    }).catch(function () {
      if (token === readerSessionToken) setReaderRoomStatus('Sin conexión temporal a Firebase (' + (error && error.message ? error.message : 'error de red') + '). Reintentando…', 'warning');
    }).then(function () {
      if (token === readerSessionToken) readerPollInProgress = false;
    }, function () {
      if (token === readerSessionToken) readerPollInProgress = false;
    });
  }

  function stopReaderConnection() {
    if (readerPollTimer !== null) { root.clearInterval(readerPollTimer); readerPollTimer = null; }
    readerSessionToken++;
    readerPollInProgress = false;
    readerRoomCode = '';
    readerLastSelectionVersion = '';
    setReaderRoomStatus('Lector desconectado.', '');
  }

  function connectReaderToRoom(code) {
    var normalized = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4);
    if (normalized.length !== 4) { setReaderRoomStatus('Escribe el código de 4 caracteres del Director.', 'warning'); return; }
    stopReaderConnection();
    readerRoomCode = normalized;
    var token = ++readerSessionToken;
    setReaderRoomStatus('Conectando al canal de seguimiento de la sala ' + normalized + '…', '');
    pollReaderSelection(token);
    readerPollTimer = root.setInterval(function () {
      pollReaderSelection(token);
    }, 5000);
  }

  function showCatalog() {
    stopAutoScroll();
    document.getElementById('song-screen').hidden = true;
    document.getElementById('catalog-screen').hidden = false;
    root.scrollTo(0, 0);
  }

  function refreshCatalog() {
    if (requestInProgress) return;
    requestInProgress = true;
    setStatus('Conectando a Firebase…');
    document.getElementById('reader-message').hidden = true;
    fetchOfficialCatalog().then(function (songs) {
      if (!songs.length) throw new Error('Firebase respondió, pero no se encontraron canciones oficiales.');
      activeSongs = songs;
      applyPendingRemoteSong();
      return saveCache(songs).then(function (saved) {
        setStatus(saved
          ? 'Firebase conectado · ' + songs.length + ' cantos · copia offline guardada'
          : 'Firebase conectado · ' + songs.length + ' cantos · copia offline no guardada',
          saved ? 'online' : 'warning');
        applyFilter();
        if (!saved) {
          var cacheWarning = document.getElementById('reader-message');
          cacheWarning.textContent = 'El catálogo se descargó correctamente, pero Safari no permitió guardar una copia sin conexión. Puedes consultar las canciones mientras tengas Internet.';
          cacheWarning.hidden = false;
        }
      });
    }).catch(function (error) {
      return readCache().then(function (cached) {
        if (cached && cached.length) {
          activeSongs = cached;
          setStatus('Catálogo guardado en este iPad · ' + cached.length, 'offline');
          applyFilter();
          applyPendingRemoteSong();
          var message = document.getElementById('reader-message');
          message.textContent = 'No fue posible actualizar desde Firebase. Se está mostrando la última copia guardada en este dispositivo. ' + error.message;
          message.hidden = false;
        } else {
          setStatus('Sin conexión al catálogo', 'offline');
          var messageNoCache = document.getElementById('reader-message');
          messageNoCache.textContent = 'No se pudo conectar con Firebase y todavía no hay un catálogo guardado en este iPad. ' + error.message;
          messageNoCache.hidden = false;
          document.getElementById('catalog-summary').textContent = 'No hay canciones disponibles todavía.';
        }
      });
    }).then(function () {
      requestInProgress = false;
    }, function () {
      requestInProgress = false;
    });
  }

  function bindEvents() {
    document.getElementById('song-search').addEventListener('input', applyFilter);
    document.getElementById('refresh-button').addEventListener('click', refreshCatalog);
    document.getElementById('song-list').addEventListener('click', function (event) {
      var target = event.target;
      while (target && target !== this && !target.getAttribute('data-song-index')) target = target.parentNode;
      if (target && target.getAttribute('data-song-index') !== null) openSong(Number(target.getAttribute('data-song-index')));
    });
    var filters = document.querySelectorAll('.filter-button');
    for (var i = 0; i < filters.length; i++) {
      filters[i].addEventListener('click', function () {
        activeFilter = this.getAttribute('data-filter');
        for (var j = 0; j < filters.length; j++) filters[j].className = filters[j] === this ? 'filter-button active' : 'filter-button';
        applyFilter();
      });
    }
    document.getElementById('back-button').addEventListener('click', showCatalog);
    document.getElementById('previous-song').addEventListener('click', function () { openSong(currentSongIndex - 1); });
    document.getElementById('next-song').addEventListener('click', function () { openSong(currentSongIndex + 1); });
    document.getElementById('font-down').addEventListener('click', function () {
      fontSize = Math.max(14, fontSize - 1);
      renderSongContent(activeSongs[currentSongIndex]);
    });
    document.getElementById('font-up').addEventListener('click', function () {
      fontSize = Math.min(28, fontSize + 1);
      renderSongContent(activeSongs[currentSongIndex]);
    });
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('room-connect').addEventListener('click', function () {
      connectReaderToRoom(document.getElementById('room-code').value, true);
    });
    document.getElementById('room-code').addEventListener('input', function () {
      this.value = String(this.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4);
    });
    document.getElementById('room-code').addEventListener('keydown', function (event) {
      if (event.key === 'Enter') connectReaderToRoom(this.value, true);
    });
    document.getElementById('room-disconnect').addEventListener('click', stopReaderConnection);
    document.getElementById('transpose-down-tone').addEventListener('click', function () { changeTranspose(-2); });
    document.getElementById('transpose-down-half').addEventListener('click', function () { changeTranspose(-1); });
    document.getElementById('transpose-up-half').addEventListener('click', function () { changeTranspose(1); });
    document.getElementById('transpose-up-tone').addEventListener('click', function () { changeTranspose(2); });
    document.getElementById('transpose-reset').addEventListener('click', resetTranspose);
    document.getElementById('auto-scroll-toggle').addEventListener('click', startAutoScroll);
    document.getElementById('auto-scroll-speed').addEventListener('change', function () {
      autoScrollSpeed = Math.max(1, Math.min(4, Number(this.value) || 2));
    });
    root.addEventListener('pagehide', stopAutoScroll);
    root.addEventListener('pagehide', stopReaderConnection);
  }

  root.CancioneroIpadReader = {
    decodeValue: decodeValue,
    decodeFields: decodeFields,
    normalizeDocument: normalizeDocument,
    getCatalogMeta: getCatalogMeta,
    sortOfficialSongs: sortOfficialSongs,
    fetchOfficialCatalog: fetchOfficialCatalog,
    saveCache: saveCache,
    readCache: readCache,
    getSavedTheme: getSavedTheme,
    saveTheme: saveTheme,
    transposeNote: transposeNote,
    transposeChordSymbol: transposeChordSymbol,
    transposeRawText: transposeRawText,
    openSongById: openSongById,
    findSongIndexById: findSongIndexById,
    normalizeReaderSelection: normalizeReaderSelection,
    storageRoot: root
  };

  if (typeof document !== 'undefined') {
    bindEvents();
    applyTheme(getSavedTheme());
    readCache().then(function (cached) {
      if (cached && cached.length && !activeSongs.length) {
        activeSongs = cached;
        setStatus('Catálogo guardado · ' + cached.length, 'offline');
        applyFilter();
        applyPendingRemoteSong();
      }
    });
    refreshCatalog();
  }
})(typeof window !== 'undefined' ? window : this);