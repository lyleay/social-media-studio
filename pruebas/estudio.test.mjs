import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validar, TIPOS } from '../scripts/estudio.mjs';
import { componer } from '../motor/musica.mjs';

const json = f => JSON.parse(readFileSync(f, 'utf8'));
const CLI = 'scripts/estudio.mjs';
const correr = (...a) => spawnSync(process.execPath, [CLI, ...a], { encoding: 'utf8' });

test('todas las plantillas son válidas', () => { for (const f of readdirSync('plantillas')) assert.deepEqual(validar(json('plantillas/' + f)), [], f); });
test('el motor dibuja cada escena declarada y las referencias la documentan', () => {
  const m = readFileSync('motor/motor.js', 'utf8'), doc = readFileSync('.claude/skills/video-motion/references/escenas.md', 'utf8');
  for (const t of Object.values(TIPOS).flat()) assert.match(m, new RegExp(`^    ${t}\\(g, t, d, s\\)`, 'm'), t);
  for (const t of TIPOS.video) assert.ok(doc.includes('`' + t + '`'), 'sin documentar: ' + t);
});
test('rechaza briefs incorrectos', () => {
  const b = json('plantillas/ancla.json'); b.marca.colores.acento = 'rojo'; b.escenas[0].tipo = 'nada'; b.formatos = ['3:7'];
  const e = validar(b).join(); assert.match(e, /acento/); assert.match(e, /nada/); assert.match(e, /formatos/);
});
test('la música dura lo mismo que el video, es repetible y no satura', () => {
  const b = json('plantillas/historia.json'); b.escenas.forEach(s => { s.segundos = s.golpes * 60 / b.bpm; }); const d = b.escenas.reduce((a, s) => a + s.segundos, 0), w = componer(b);
  assert.equal(w.readUInt32LE(40), Math.round(d * 48000) * 4); assert.ok(w.equals(componer(b))); let pico = 0; for (let i = 44; i < w.length; i += 2) pico = Math.max(pico, Math.abs(w.readInt16LE(i))); assert.ok(pico > 8000 && pico < 32000, String(pico));
});
test('construye sin salir del proyecto y escapa el texto', () => {
  const d = mkdtempSync(join(tmpdir(), 'estudio-')); assert.equal(correr('nuevo', 'a', '--plantilla', 'oferta', '--en', d).status, 0); const f = join(d, 'a', 'brief.json'), b = json(f);
  return import('node:fs').then(({ writeFileSync }) => {
    b.escenas[0].texto = '</script><b>'; writeFileSync(f, JSON.stringify(b)); assert.equal(correr('construir', join(d, 'a'), '--formato', '1:1').status, 0);
    assert.ok(!readFileSync(join(d, 'a/.construido/1x1/index.html'), 'utf8').includes('</script><b>'));
    b.escenas[0] = { tipo: 'imagen', golpes: 1, imagen: '../../secreto.png' }; writeFileSync(f, JSON.stringify(b)); assert.notEqual(correr('construir', join(d, 'a')).status, 0);
  });
});
test('la guía cubre las 123 skills, sin inventar ninguna', () => {
  const g = readFileSync('docs/skills.md', 'utf8'); let n = 0;
  for (const [k, d] of [['A', 'social-media-skills'], ['B', 'linkedin-charlie']]) {
    const reales = readdirSync(`library/${d}/skills`).sort(), guia = [...g.matchAll(new RegExp(`^\\| ${k} \`([a-z0-9-]+)\``, 'gm'))].map(x => x[1]).sort();
    assert.deepEqual(guia, reales); n += reales.length; assert.ok(existsSync(`library/${d}/LICENSE`));
  }
  assert.equal(n, 123);
});
