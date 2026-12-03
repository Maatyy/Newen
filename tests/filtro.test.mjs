import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLOQUEAR, PERMITIR } from './filtro-casos.mjs';
import '../public/filtro-usuario.js';

const F = globalThis.NewenFiltro;

test('bloquea @usuarios obscenos, ofensivos y de doble sentido', () => {
  const pasan = BLOQUEAR.filter(u => !F.ofensivo(u));
  assert.deepEqual(pasan, [], 'deberían bloquearse: ' + pasan.join(', '));
});

test('no bloquea nombres y palabras normales', () => {
  const malos = PERMITIR.filter(u => F.ofensivo(u)).map(u => u + ' (' + F.motivo(u) + ')');
  assert.deepEqual(malos, [], 'no deberían bloquearse: ' + malos.join(', '));
});
