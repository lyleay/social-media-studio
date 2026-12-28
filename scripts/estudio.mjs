#!/usr/bin/env node
// Uso: node scripts/estudio.mjs <nuevo|construir|revisar|render|imagenes|html|ver|doctor> ...
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { componer } from '../motor/musica.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const FORMATOS = { '16:9': [1920, 1080], '9:16': [1080, 1920], '4:5': [1080, 1350], '1:1': [1080, 1080], '2:3': [1000, 1500], '1.91:1': [1200, 628] };
const VIDEO = 'trama chat plano rodillo titular ondas fila pila ficha mosaico teclas foto pausa cierre producto accion confirmacion conteo celebracion bandas texto imagen oferta lista frase rueda carrusel inundacion rebote cubos iconos moneda mundo acordeon remate apertura consulta pasos tabla remarca orbita firma cifra terminales ventanas pixeles autoria sello'.split(' ');
export const AMBIENTES = ['pulso', 'calido', 'saltos', 'suave', 'tecnico'];
const LISTAS = ['tarjetas', 'elementos', 'ventanas']; // sus objetos pueden llevar imagen
export const TIPOS = { video: VIDEO, capa: ['tercio', 'boton', 'etiqueta'], imagenes: ['portada', 'punto', 'dato', 'cita', 'llamada'] };
const morir = m => { console.error('✗ ' + m); process.exit(1); };
const slug = f => f.replace(':', 'x').replace('.', '_');

export function validar(b) {
  const e = [], ok = (c, m) => c || e.push(m), color = c => /^#[0-9a-f]{6}$/i.test(c || '');
  ok(TIPOS[b.tipo], 'tipo debe ser video, capa o imagenes'); ok(b.marca?.nombre?.trim(), 'falta marca.nombre');
  for (const c of ['claro', 'oscuro', 'principal', 'secundario', 'acento']) ok(color(b.marca?.colores?.[c]), `marca.colores.${c} debe ser #rrggbb`);
  ok(Array.isArray(b.formatos) && b.formatos.length && b.formatos.every(f => FORMATOS[f]), 'formatos válidos: ' + Object.keys(FORMATOS).join(', '));
  ok(b.bpm === undefined || (b.bpm >= 60 && b.bpm <= 200), 'bpm entre 60 y 200'); ok(Array.isArray(b.escenas) && b.escenas.length, 'faltan escenas'); ok(b.ambiente === undefined || AMBIENTES.includes(b.ambiente), 'ambiente: ' + AMBIENTES.join(', '));
  (b.escenas || []).forEach((s, i) => { ok(TIPOS[b.tipo]?.includes(s.tipo), `escena ${i + 1}: "${s.tipo}" no existe para ${b.tipo}`); ok(b.tipo === 'imagenes' || s.golpes > 0 || s.segundos > 0, `escena ${i + 1}: falta golpes o segundos`); });
  if (b.marca?.simbolo?.trazo) ok(!b.marca.simbolo.caja || b.marca.simbolo.caja.length === 4, 'marca.simbolo.caja son 4 números');
  return e;
}
function leer(dir) {
  dir = resolve(dir || '.'); const f = join(dir, 'brief.json'); if (!existsSync(f)) morir('No encuentro ' + f);
  let b; try { b = JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (x) { morir('brief.json inválido: ' + x.message); }
  const e = validar(b); if (e.length) morir('Corrige brief.json:\n  - ' + e.join('\n  - '));
  b.bpm ||= 128; b.fps ||= b.tipo === 'imagenes' ? 30 : 60; b.transparente = b.tipo === 'capa';
  b.escenas.forEach(s => { s.segundos = b.tipo === 'imagenes' ? 1 : s.segundos || s.golpes * 60 / b.bpm; });
  return { dir, b, dur: b.escenas.reduce((a, s) => a + s.segundos, 0) };
}
function dentro(dir, rel) { const p = resolve(dir, rel); if (!p.startsWith(dir + sep) || !existsSync(p)) morir('Archivo no encontrado dentro del proyecto: ' + rel); return p; }
function construir(dir, formato) {
  const p = leer(dir), { b, dur } = p, [w, h] = FORMATOS[formato], out = join(p.dir, '.construido', slug(formato)); rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'assets'), { recursive: true });
  const copiar = rel => { const o = dentro(p.dir, rel), n = rel.replace(/[\\/]/g, '_'); cpSync(o, join(out, 'assets', n)); return n; };
  b.escenas.forEach(s => { if (s.imagen) s.imagen = copiar(s.imagen); for (const k of LISTAS) (s[k] || []).forEach(o => { if (o.imagen) o.imagen = copiar(o.imagen); }); }); if (b.producto?.imagen) b.producto.imagen = copiar(b.producto.imagen); if (b.marca.simbolo?.imagen) b.marca.simbolo.imagen = copiar(b.marca.simbolo.imagen);
  const fuente = b.marca.fuente ? copiar(b.marca.fuente) : (cpSync(join(RAIZ, 'motor/fuentes/inter.woff2'), join(out, 'assets/inter.woff2')), 'inter.woff2');
  let audio = ''; if (b.tipo === 'video' && b.musica !== false) { let a = 'musica.wav'; if (typeof b.musica === 'string') a = copiar(b.musica); else writeFileSync(join(out, 'assets', a), componer(b)); audio = `<audio id="musica" src="assets/${a}" data-start="0" data-duration="${dur}" data-track-index="1" data-volume="1" data-fade-out="0.2"></audio>`; }
  cpSync(join(RAIZ, 'motor/motor.js'), join(out, 'motor.js')); cpSync(join(RAIZ, 'motor/fuentes/archivo.woff2'), join(out, 'assets/archivo.woff2'));
  const estilos = readdirSync(join(RAIZ, 'motor/estilos')).filter(f => f.endsWith('.js')).sort(); estilos.forEach(f => cpSync(join(RAIZ, 'motor/estilos', f), join(out, f)));
  const gsap = createRequire(import.meta.url).resolve('gsap/dist/gsap.min.js'); cpSync(gsap, join(out, 'gsap.min.js'));
  const datos = JSON.stringify({ ...b, ancho: w, alto: h }).replace(/</g, '\\u003c'), fondo = b.transparente ? 'transparent' : b.marca.colores.oscuro;
  writeFileSync(join(out, 'index.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=${w}, height=${h}"><script src="gsap.min.js"></script>
<style>@font-face{font-family:Marca;src:url("assets/${fuente}");font-weight:100 900}@font-face{font-family:Bloque;src:url("assets/archivo.woff2");font-weight:100 900;font-stretch:62% 125%}*{margin:0}html,body{width:${w}px;height:${h}px;overflow:hidden;background:${fondo}}#root{position:relative;width:100%;height:100%;font-family:Marca}#lienzo{position:absolute;inset:0;width:100%;height:100%}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-fps="${b.fps}" data-width="${w}" data-height="${h}"><canvas id="lienzo" class="clip" data-start="0" data-duration="${dur}" data-track-index="0" width="${w}" height="${h}"></canvas>${audio}</div>
<script>window.BRIEF=${datos};</script>${estilos.map(f => `<script src="${f}"></script>`).join('')}<script src="motor.js"></script><script>const tl=gsap.timeline({paused:true});tl.to({},{duration:${dur}});window.__timelines=window.__timelines||{};window.__timelines["main"]=tl;</script></body></html>`);
  return { ...p, out, w, h };
}
function hf(args, o = {}) {
  let pk; try { pk = createRequire(import.meta.url).resolve('hyperframes/package.json'); } catch { morir('Falta instalar dependencias: ejecuta "npm install" en ' + RAIZ); }
  const m = JSON.parse(readFileSync(pk, 'utf8')), bin = join(dirname(pk), typeof m.bin === 'string' ? m.bin : m.bin.hyperframes);
  const r = spawnSync(process.execPath, [bin, ...args], { stdio: 'inherit', env: { ...process.env, DO_NOT_TRACK: '1', HYPERFRAMES_NO_TELEMETRY: '1', HYPERFRAMES_NO_WARM_CHECK: '1' }, ...o }); if (r.status) morir('Falló hyperframes ' + args[0]); return r;
}
function opciones(a) { const o = { _: [] }; for (let i = 0; i < a.length; i++) a[i].startsWith('--') ? (o[a[i].slice(2)] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true) : o._.push(a[i]); return o; }
const elegir = (o, b) => { const f = o.formato ? String(o.formato).split(',') : b.formatos; f.forEach(x => FORMATOS[x] || morir('Formato desconocido: ' + x)); return f; };
function fotos(p, tiempos, destino) { rmSync(destino, { recursive: true, force: true }); mkdirSync(destino, { recursive: true }); hf(['snapshot', p.out, '--at', tiempos.map(t => +t.toFixed(3)).join(','), '--no-end', '--output', destino], { stdio: ['ignore', 'ignore', 'inherit'] }); }

const ORDENES = {
  nuevo(o) {
    const [n] = o._, pl = o.plantilla || 'ancla'; if (!n || !/^[\w-]+$/.test(n)) morir('Uso: nuevo <nombre-sin-espacios> --plantilla <' + readdirSync(join(RAIZ, 'plantillas')).map(f => basename(f, '.json')).join('|') + '>');
    const f = join(RAIZ, 'plantillas', basename(String(pl)) + '.json'), d = resolve(o.en || 'proyectos', n); if (!existsSync(f)) morir('No existe la plantilla ' + pl); if (existsSync(d)) morir('Ya existe ' + d);
    mkdirSync(join(d, 'recursos'), { recursive: true }); cpSync(f, join(d, 'brief.json')); console.log('✓ ' + join(d, 'brief.json'));
  },
  construir(o) { const { b } = leer(o._[0]); for (const f of elegir(o, b)) console.log('✓ ' + construir(o._[0], f).out); },
  revisar(o) { // una foto por escena, cerca del final, para inspección visual
    const { b, dir } = leer(o._[0]); for (const f of elegir(o, b)) { const p = construir(o._[0], f), d = join(dir, 'revision', slug(f)); hf(['lint', p.out]); let t = 0; const ts = b.escenas.flatMap(s => { const a = t; t += s.segundos; return o.fino ? [a + s.segundos * .12, a + s.segundos * .5, a + s.segundos * .85] : [a + s.segundos * .72]; }); fotos(p, ts, d); console.log(`✓ ${ts.length} cuadros en ${d}`); }
  },
  render(o) {
    const { b, dir } = leer(o._[0]); if (b.tipo === 'imagenes') return ORDENES.imagenes(o); const ext = b.transparente ? (o.contenedor || 'mov') : 'mp4', q = o.calidad || 'looks';
    if (!['mov', 'webm', 'mp4'].includes(ext)) morir('contenedor: mov o webm'); if (!['draft', 'looks', 'delivery'].includes(q)) morir('calidad: draft, looks o delivery'); mkdirSync(join(dir, 'salida'), { recursive: true });
    for (const f of elegir(o, b)) { const p = construir(o._[0], f), s = join(dir, 'salida', `${basename(dir)}-${slug(f)}.${ext}`); hf(['render', p.out, '-o', s, '--format', ext, '--quality', q, '--fps', String(o.fps || b.fps), '--quiet']); if (!existsSync(s) || !statSync(s).size) morir('El render no produjo ' + s); console.log('✓ ' + s); }
  },
  imagenes(o) {
    const { b, dir } = leer(o._[0]); if (b.tipo !== 'imagenes') morir('Este proyecto es de tipo ' + b.tipo);
    for (const f of elegir(o, b)) { const p = construir(o._[0], f), d = join(dir, 'salida', slug(f)); fotos(p, b.escenas.map((_, i) => i + .5), d); const g = readdirSync(d).filter(x => extname(x) === '.png' && /at-/.test(x)).sort((a, c) => parseFloat(a.match(/at-([\d.]+)s/)[1]) - parseFloat(c.match(/at-([\d.]+)s/)[1])); if (g.length !== b.escenas.length) morir(`Esperaba ${b.escenas.length} láminas y hay ${g.length}`); g.forEach((x, i) => renameSync(join(d, x), join(d, String(i + 1).padStart(2, '0') + '.png'))); readdirSync(d).filter(x => !/^\d\d\.png$/.test(x)).forEach(x => rmSync(join(d, x), { recursive: true })); console.log(`✓ ${g.length} láminas en ${d}`); }
  },
  html(o) { // un solo archivo que se abre sin internet: reproductor con sonido y barra de tiempo
    const { b, dir } = leer(o._[0]); if (b.tipo !== 'video') morir('html solo aplica a videos'); mkdirSync(join(dir, 'salida'), { recursive: true });
    const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
    for (const f of elegir(o, b)) {
      const p = construir(o._[0], f), as = join(p.out, 'assets'), dat = Object.fromEntries(readdirSync(as).map(x => [x, `data:${MIME[extname(x).toLowerCase()] || 'application/octet-stream'};base64,` + readFileSync(join(as, x)).toString('base64')])), s = join(dir, 'salida', `${basename(dir)}-${slug(f)}.html`); let h = readFileSync(join(p.out, 'index.html'), 'utf8');
      const imagenes = Object.fromEntries(Object.entries(dat).filter(([k]) => /\.(png|jpe?g|webp|svg)$/i.test(k)));
      h = h.replace(/<script src="gsap[^<]*<\/script>/, '').replace(/<script>const tl=[\s\S]*?<\/script>/, () => `<script>(()=>{const D=${p.dur},a=document.querySelector('audio'),b=document.createElement('footer');b.innerHTML='<button>Reproducir</button><input type="range" min="0" max="'+D+'" step="0.01" value="0" aria-label="Posición">';document.body.append(b);const [k,r]=b.children;let on=false,t0=0,t=0;const ver=()=>{r.value=t;window.renderAt(t)};const paso=()=>{if(!on)return;t=a?a.currentTime:(performance.now()-t0)/1000;if(t>=D-.03){parar();return}ver();requestAnimationFrame(paso)};const parar=()=>{on=false;a&&a.pause();k.textContent='Reproducir'};k.onclick=async()=>{if(on)return parar();if(t>=D-.1)t=0;on=true;k.textContent='Pausa';if(a){a.currentTime=t;await a.play()}else t0=performance.now()-t*1000;paso()};r.oninput=()=>{parar();t=+r.value;ver()}})()</script>`)
        .replace('</style>', () => `html,body{width:auto;height:auto;min-height:100svh;overflow:auto;background:#101114}body{display:grid;place-content:center;justify-items:center;gap:12px}#root{width:min(100vw,calc((100svh - 80px)*${p.w / p.h}));height:auto;aspect-ratio:${p.w}/${p.h}}footer{display:flex;gap:12px;width:min(92vw,640px)}footer input{flex:1}footer button{padding:10px 18px;border:0;border-radius:99px;font:600 15px Marca}</style>`)
        .replace(/<script src="([\w.-]+)"><\/script>/g, (_, x) => `<script>${readFileSync(join(p.out, x), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`).replace('<script>window.BRIEF=', () => `<script>window.RECURSOS=${JSON.stringify(imagenes)};window.BRIEF=`).replace(/assets\/([\w.-]+)"/g, (m, x) => dat[x] ? dat[x] + '"' : m);
      writeFileSync(s, h); console.log('✓ ' + s);
    }
  },
  ver(o) { const { b } = leer(o._[0]); hf(['preview', construir(o._[0], elegir(o, b)[0]).out, '--background']); },
  doctor() { hf(['doctor']); },
};
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const [c, ...a] = process.argv.slice(2); (ORDENES[c] || (() => morir('Órdenes: ' + Object.keys(ORDENES).join(', '))))(opciones(a)); }
