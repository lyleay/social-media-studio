// Música original sintetizada: sigue el BPM y acentúa cada cambio de escena.
const FS = 48000, TAU = Math.PI * 2;
export function componer(brief) {
  const dur = brief.escenas.reduce((a, s) => a + s.segundos, 0), n = Math.round(dur * FS), L = new Float32Array(n), R = new Float32Array(n), beat = 60 / brief.bpm;
  let sem = 7; const rnd = () => ((sem = sem * 16807 % 2147483647) / 2147483647) * 2 - 1, hz = m => 440 * 2 ** ((m - 69) / 12);
  const poner = (t, d, fn, pan = 0, gan = 1) => { const a = Math.round(t * FS), m = Math.round(d * FS), l = Math.sqrt((1 - pan) / 2) * 1.41 * gan, r = Math.sqrt((1 + pan) / 2) * 1.41 * gan; for (let i = 0; i < m; i++) { const j = a + i; if (j < 0 || j >= n) continue; const x = i / FS, v = fn(x) * Math.min(1, x / .002) * Math.min(1, (d - x) / .02); L[j] += v * l; R[j] += v * r; } };
  const bombo = (t, g = 1) => poner(t, .38, x => Math.sin(TAU * (46 * x + 3 * (1 - Math.exp(-x * 45)))) * Math.exp(-x * 9), 0, .75 * g);
  const palma = t => { let p = 0; poner(t, .2, x => { const r = rnd(), y = r - p; p = r; return y * Math.exp(-x * 26); }, 0, .17); };
  const hat = (t, g, pan) => { let p = 0; poner(t, .06, x => { const r = rnd(), y = r - p; p = r; return y * Math.exp(-x * 75); }, pan, .07 * g); };
  const bajo = (t, m, d) => poner(t, d, x => { const a = TAU * hz(m) * x; return Math.tanh(1.5 * (Math.sin(a) + .35 * Math.sin(2 * a))) * Math.exp(-x * 3); }, 0, .26);
  const nota = (t, m, d, g, pan) => poner(t, d, x => { const a = TAU * hz(m) * x; return Math.sin(a + 1.3 * Math.exp(-x * 13) * Math.sin(2 * a)) * Math.exp(-x * 4.5); }, pan, g);
  const barrido = (t, d, g) => { let y = 0; poner(t, d, x => { const u = x / d; y += (rnd() - y) * (.02 + .4 * u * u); return y * u * u; }, 0, g); };
  const clic = t => { nota(t, 96, .05, .16, .1); nota(t + .03, 84, .05, .1, -.1); };
  // Capas para los otros ambientes.
  const colchon = (t, ms, d, g) => ms.forEach((m, j) => poner(t, d, x => { const e = Math.min(1, x / .5) * Math.min(1, (d - x) / .6), a = TAU * hz(m) * x; return e * (Math.sin(a + .3 * Math.sin(TAU * 4.5 * x)) + .4 * Math.sin(a * 1.004) + .16 * Math.sin(2 * a)); }, j * .4 - .6, g));
  const tecla = t => { let p = 0; poner(t, .025, x => { const r = rnd(), y = r - p; p = r; return y * Math.exp(-x * 220); }, rnd() * .4, .09); };
  const amb = brief.ambiente || 'pulso';
  const ACORDES = [[33, [57, 60, 64, 67]], [29, [57, 60, 65, 69]], [36, [55, 60, 64, 67]], [31, [55, 59, 62, 67]]];
  // Silencios: la pausa previa al cierre queda sin ritmo.
  let t = 0; const esc = brief.escenas.map(s => { const o = { ...s, a: t, b: t + s.segundos }; t = o.b; return o; }), en = x => esc.find(s => x < s.b - 1e-6) || esc.at(-1);
  const quieto = new Set(['pausa', 'cierre', 'bandas', 'inundacion', 'remate', 'firma', 'sello']);
  for (let i = 0; i * beat < dur - .05; i++) {
    const x = i * beat, [r, ac] = ACORDES[(i >> 2) % 4]; if (quieto.has(en(x + .01).tipo)) continue;
    if (amb === 'calido' || amb === 'suave') { if (i % 4 === 0) colchon(x, ac, Math.min(beat * 4.6, dur - x), amb === 'calido' ? .05 : .04); if (i % 4 === 0) bajo(x, r, beat * 1.6); if (i >= 4) { if (i % 2 === 0) bombo(x, .5); if (amb === 'suave') { hat(x + beat / 2, .7, .3); if (i % 4 === 3) palma(x); } } nota(x + (i % 2 ? beat / 2 : 0), ac[(i * 3) % 4] + 12, .7, .055, i % 2 ? .4 : -.4); continue; }
    if (amb === 'tecnico') { if (i % 4 === 0 || i % 8 === 5) bombo(x, .95); if (i % 4 === 2) palma(x); for (let j = 0; j < 4; j++) if ((i * 5 + j * 3) % 7 < 4) hat(x + j * beat / 4, .7, j * .3 - .4); if (i % 2 === 0) bajo(x, r, beat * 1.4); if (i % 4 === 3) nota(x + beat / 2, ac[i % 3] + 24, .08, .05, .5); continue; }
    if (amb === 'saltos') { bombo(x); if (i % 2) palma(x); hat(x + beat / 2, 1.2, .3); [0, .5, .75].forEach((v, j) => bajo(x + beat * v, r + [0, 12, 7][(j + i) % 3], beat * .2)); ac.forEach((m, j) => nota(x + beat / 2, m + 12, .16, .06, j * .3 - .45)); continue; }
    bombo(x); if (i % 2) palma(x); hat(x + beat / 2, 1, .3); hat(x + beat / 4, .5, -.3); hat(x + beat * .75, .5, -.2);
    bajo(x, r, beat * .45); bajo(x + beat * .5, r + (i % 2 ? 12 : 0), beat * .4); if (i % 2 === 0) ac.forEach((m, j) => nota(x, m, .5, .07, j * .3 - .45));
  }
  esc.forEach((s, i) => {
    const [, ac] = ACORDES[(Math.round(s.a / beat) >> 2) % 4], m = ac[i % ac.length] + 12;
    if (i && s.tipo !== 'pausa') { nota(s.a, m, .35, .15, i % 2 ? .35 : -.35); nota(s.a + beat / 4, m + 7, .3, .06, i % 2 ? -.4 : .4); }
    if (s.tipo === 'accion') { clic(s.a + s.segundos * .42); clic(s.a + s.segundos * .8); }
    if (s.tipo === 'boton') clic(s.a + s.segundos * .5);
    if (s.tipo === 'consulta') clic(s.b - .5); if (s.tipo === 'frase') clic(s.a + s.segundos * .64 - .15); if (s.tipo === 'tabla') clic(s.a + s.segundos * .34);
    const escribe = { consulta: [.55, s.segundos - .95, s.texto], terminales: [0, s.segundos - .3, s.texto], ventanas: [0, s.segundos * .3, s.texto], frase: [s.segundos * .4, s.segundos * .64 - .4, s.pregunta], autoria: [.3, s.segundos * .62, s.nombre || brief.marca.nombre] }[s.tipo];
    if (escribe?.[2]) for (let j = 0; j < escribe[2].length; j++) tecla(s.a + escribe[0] + (escribe[1] - escribe[0]) * j / escribe[2].length);
    if (s.tipo === 'pasos') { const m = (s.pasos || [1, 2, 3]).length; for (let j = 0; j < m; j++) nota(s.a + .4 + (s.segundos * .7 - .4) / m * (j + .72), 76 + j * 3, .3, .11, 0); }
    if (s.tipo === 'rebote') { const m = String(s.texto || brief.marca.nombre).split(/\s+/).length; for (let j = 0; j < m; j++) { const h = s.a + .3 + j * (s.segundos - .85) / m; bombo(h, .9); nota(h, 64 + j * 5, .3, .18, j % 2 ? .3 : -.3); } }
    if (s.tipo === 'confirmacion') [76, 81, 88].forEach((q, j) => nota(s.a + .16 + j * .08, q, 1, .16, j * .3 - .3));
    if (s.tipo === 'conteo') for (let j = 0; j < 40; j++) nota(s.a + .45 + (s.segundos - 1) * (j / 40), 64 + j * .6, .06, .05, Math.sin(j));
    if (s.tipo === 'celebracion') { barrido(s.a - .4, .4, .5); bombo(s.a, 1.1); [69, 76, 81, 84].forEach((q, j) => nota(s.a + j * .04, q, .9, .12, j * .3 - .45)); }
    if (quieto.has(s.tipo) && s.tipo !== 'pausa') { barrido(s.a - .5, .5, .45); bombo(s.a, 1.1); bajo(s.a, 33, 1.1); [69, 76, 81, 88].forEach((q, j) => nota(s.a + .08 + j * .09, q, 1.6, .15, j * .35 - .5)); }
  });
  // Los ambientes tranquilos se llevan al mismo volumen que el resto.
  let suma = 0; for (let i = 0; i < n; i++) suma += L[i] * L[i] + R[i] * R[i]; const k = amb === 'pulso' ? 1.1 : Math.min(3, .24 / Math.sqrt(suma / (2 * n)));
  const buf = Buffer.alloc(44 + n * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(FS, 24); buf.writeUInt32LE(FS * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { const f = Math.min(1, (n - i) / (FS * .25)) * 30000; buf.writeInt16LE(Math.tanh(L[i] * k) * f, 44 + i * 4); buf.writeInt16LE(Math.tanh(R[i] * k) * f, 46 + i * 4); }
  return buf;
}
