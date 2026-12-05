#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('respaldo-pre-migracion.html', 'utf8');
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1].trim())
  .filter(Boolean);

assert.equal(scripts.length, 1, 'El exportador debe tener un único script inline ejecutable.');
assert.doesNotThrow(() => new vm.Script(scripts[0]), 'El JavaScript del exportador debe tener sintaxis válida.');

const source = scripts[0];
assert.match(source, /cancionero-iglesia-7560f/, 'Debe fijar el proyecto de producción.');
assert.match(source, /cancionero-pruebas/, 'Debe fijar el proyecto de laboratorio.');
assert.match(source, /EXPECTED_PATH='\/cancionero-pruebas\/respaldo-pre-migracion\.html'/, 'Debe bloquear rutas distintas.');
assert.equal((source.match(/get\(\{source:'server'\}\)/g) || []).length, 2,
  'Debe leer ambas colecciones exclusivamente desde servidor.');
assert.match(source, /crypto\.subtle\.digest\('SHA-256'/, 'Debe verificar hashes SHA-256.');
assert.match(source, /manifest\.entries/, 'Debe validar las entradas del manifiesto.');
assert.match(source, /PROTECTED=\[/, 'Debe fijar la lista de IDs comunitarios protegidos.');

const protectedMatch = source.match(/const PROTECTED=(\[[\s\S]*?\]);/);
assert.ok(protectedMatch, 'Debe existir la lista exacta de IDs protegidos.');
const protectedIds = JSON.parse(protectedMatch[1]);
assert.equal(protectedIds.length, 51, 'El conjunto protegido debe contener 51 IDs.');
assert.equal(new Set(protectedIds).size, 51, 'Los IDs protegidos deben ser únicos.');

assert.equal(source.includes('.set('), false, 'El exportador no debe contener escrituras Firestore set.');
assert.equal(source.includes('.update('), false, 'El exportador no debe contener escrituras Firestore update.');
assert.equal(source.includes('.delete('), false, 'El exportador no debe contener escrituras Firestore delete.');
assert.equal(source.includes(".collection('songs').add("), false, 'El exportador no debe añadir documentos.');

console.log('OK: exportador de respaldo de solo lectura, guard de entorno, 51 IDs y verificación SHA-256.');
