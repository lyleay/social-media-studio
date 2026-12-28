// Motor de escenas. Cada cuadro es función pura de t: sin reloj, sin azar sin semilla.
(() => {
  const B = window.BRIEF, W = B.ancho, H = B.alto;
  const U = Math.min(W, H) / 1080, CX = W / 2, CY = H / 2, VERT = H > W * 1.1;
  const { sin, cos, PI, min, max, floor, abs, hypot, exp } = Math, TAU = PI * 2;
  const C = B.marca.colores, F = 'Marca, Inter, sans-serif', MONO = 'ui-monospace, Consolas, monospace';
  const cl = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const E = { // llegar lento, salir limpio
    out: x => 1 - (1 - x) ** 4, in: x => x ** 3,
    io: x => x < .5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4,
    spring: x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - exp(-6.5 * x) * cos(9 * x) * (1 - x),
  };
  const tw = (t, a, d, e = E.out) => e(seg(t, a, a + d));
  const rnd = n => { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const lum = c => { const [r, g, b] = hex(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const contra = (a, b) => { const x = lum(a), y = lum(b); return (max(x, y) + .05) / (min(x, y) + .05); };
  const sobre = c => contra(c, C.claro) >= contra(c, C.oscuro) ? C.claro : C.oscuro; // texto legible sobre c
  const col = (n, def) => C[n] || (/^#/.test(n || '') ? n : def);
  const smooth = x => x * x * (3 - 2 * x);
  const noise = (x, y) => { const i = floor(x), j = floor(y), u = smooth(x - i), v = smooth(y - j), h = (a, b) => rnd(a * 7919 + b * 104729); return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const fbm = (x, y) => { let s = 0, a = .5; for (let i = 0; i < 5; i++) { s += a * noise(x, y); x = x * 2 + 17; y = y * 2 + 9; a /= 2; } return s; };

  // Zona segura: en vertical las apps tapan arriba, abajo y a la derecha.
  const Z = VERT && H / W > 1.6 ? { x: W * .111, y: H * .15, w: W * .711, h: H * .5 } : { x: W * .08, y: H * .08, w: W * .84, h: H * .84 };
  const ALTO = W / H < 1.2; // sin espacio para poner titular y producto lado a lado
  const AX = CX; // el ancla vive siempre en el centro exacto

  const imgs = {};
  let sello = null; // símbolo de marca rasterizado cuando es imagen
  const path = B.marca.simbolo?.trazo ? new Path2D(B.marca.simbolo.trazo) : null;
  const vb = B.marca.simbolo?.caja || [0, 0, 100, 100];

  // ---------- primitivas ----------
  const font = (px, w = 600, f = F) => `${w} ${px}px ${f}`;
  function txt(g, s, x, y, px, o = {}) {
    s = String(s); g.save(); g.font = font(px, o.w || 600, o.f); g.letterSpacing = (o.ls ?? -.04) * px + 'px';
    if (o.max) { const m = g.measureText(s).width; if (m > o.max) { px *= o.max / m; g.font = font(px, o.w || 600, o.f); g.letterSpacing = (o.ls ?? -.04) * px + 'px'; } }
    g.textAlign = o.al || 'center'; g.textBaseline = o.bl || 'middle'; g.fillStyle = o.c || C.oscuro; g.globalAlpha *= o.a ?? 1;
    if (o.stroke) { g.strokeStyle = o.c; g.lineWidth = o.stroke; g.strokeText(s, x, y); } else g.fillText(s, x, y);
    const w = g.measureText(s).width; g.restore(); return w;
  }
  const medir = (g, s, px, w = 600, ls = -.04) => { g.save(); g.font = font(px, w); g.letterSpacing = ls * px + 'px'; const m = g.measureText(s).width; g.restore(); return m; };
  function lineas(g, s, px, ancho, w = 700) {
    const out = []; for (const bloque of String(s).split('\n')) { let l = ''; for (const p of bloque.split(' ')) { const n = l ? l + ' ' + p : p; if (l && medir(g, n, px, w) > ancho) { out.push(l); l = p; } else l = n; } out.push(l); } return out;
  }
  // Ajusta el cuerpo hasta que el texto quepa en ancho x alto.
  function ajustar(g, s, px, ancho, alto, w = 700, lh = 1.04) {
    for (; px > 20 * U; px *= .95) { const l = lineas(g, s, px, ancho, w); if (l.length * px * lh <= alto && l.every(x => medir(g, x, px, w) <= ancho)) return { px, l }; }
    return { px, l: lineas(g, s, px, ancho, w) };
  }
  const fondo = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };
  const rr = (g, x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, min(r, abs(w) / 2, abs(h) / 2)); if (c) { g.fillStyle = c; g.fill(); } };
  const circ = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.fillStyle = c; g.fill(); };
  const linea = (g, a, b, c, d, w, k) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineWidth = w; g.strokeStyle = k; g.stroke(); };
  function tarjeta(g, x, y, w, h, r, c) { g.save(); g.shadowColor = 'rgba(10,8,40,.18)'; g.shadowBlur = 70 * U; g.shadowOffsetY = 26 * U; rr(g, x, y, w, h, r, c); g.restore(); }
  function foto(g, im, x, y, w, h, z = 1) { const s = max(w / im.width, h / im.height) * z, a = im.width * s, b = im.height * s; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(im, x + (w - a) / 2, y + (h - b) / 2, a, b); g.restore(); }
  // Símbolo teñido del color pedido, centrado en x,y con alto s.
  function simbolo(g, x, y, s, c) {
    g.save(); g.translate(x, y);
    if (path) { const k = s / max(vb[2], vb[3]); g.scale(k, k); g.translate(-vb[0] - vb[2] / 2, -vb[1] - vb[3] / 2); const gr = B.marca.simbolo.grosor; if (gr) { g.lineWidth = gr; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(path); } else { g.fillStyle = c; g.fill(path, 'evenodd'); } }
    else if (sello) {
      if (B.marca.simbolo.original) { const k = s / max(sello.width, sello.height); g.drawImage(sello, -sello.width * k / 2, -sello.height * k / 2, sello.width * k, sello.height * k); }
      else { const m = simbolo.m ||= mk(512, 512), q = m.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 512, 512); const k = 512 / max(sello.width, sello.height); q.drawImage(sello, 256 - sello.width * k / 2, 256 - sello.height * k / 2, sello.width * k, sello.height * k); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, 512, 512); g.drawImage(m, -s / 2, -s / 2, s, s); }
    } else txt(g, B.marca.nombre[0].toUpperCase(), 0, s * .04, s * 1.15, { c, w: 850 });
    g.restore();
  }
  function palomita(g, x, y, r, a, c) { g.save(); g.translate(x, y); g.scale(r, r); g.lineWidth = .2; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.beginPath(); const p = cl(a / .38), q = cl((a - .38) / .62); g.moveTo(-.42, .03); g.lineTo(-.42 + .29 * p, .03 + .29 * p); if (q) g.lineTo(-.13 + .57 * q, .32 - .62 * q); if (a > 0) g.stroke(); g.restore(); }
  function cursor(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); [[0, 0], [0, 26], [7, 20], [12, 31], [17, 29], [12, 18], [21, 18]].forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 14 * U; g.fillStyle = '#0b0b10'; g.fill(); g.shadowBlur = 0; g.lineWidth = 2.2; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
  // Palabras que suben una a una y se quedan quietas.
  function cinetico(g, s, x, y, px, t, t0, o = {}) {
    const { px: p, l } = ajustar(g, s, px, o.ancho || Z.w, o.alto || Z.h, o.w || 750), lh = p * 1.04; let n = 0;
    l.forEach((ln, i) => {
      const w = medir(g, ln, p, o.w || 750), yy = y + (i - (l.length - 1) / 2) * lh; let xx = o.al === 'left' ? x : x - w / 2;
      for (const pal of ln.split(' ')) {
        const a = tw(t, t0 + n++ * (o.paso ?? .07), .5, E.out), wp = medir(g, pal + ' ', p, o.w || 750);
        g.save(); g.beginPath(); g.rect(xx - p * .2, yy - p * .62, wp + p * .3, p * 1.24); g.clip();
        txt(g, pal, xx, yy + (1 - a) * p * 1.15, p, { al: 'left', c: o.c, w: o.w || 750 }); g.restore(); xx += wp;
      }
    });
    return { px: p, alto: l.length * lh };
  }

  // ---------- escenas: "ancla" (el símbolo no se mueve, cambia el mundo) ----------
  const S = 118 * U; // tamaño del ancla
  const ancla = (g, c, s = S) => simbolo(g, AX, CY, s, c);
  const placa = (g, c, w = 190 * U, h = 190 * U, r = 46 * U) => rr(g, AX - w / 2, CY - h / 2, w, h, r, c);
  const M = {
    trama(g, t, d, s) {
      const a = col(s.fondo, C.claro), b = col(s.color, C.principal), k = C.oscuro, q = 15 * U; fondo(g, a);
      const niv = new Path2D(), osc = new Path2D();
      for (let j = -1, y = 0; y < H + q; y = ++j * q * .87) for (let i = -1; i * q < W + q; i++) {
        const x = (i + (j & 1) / 2) * q, n = noise(x / (420 * U) + 3, t * 1.3) * .62, m = noise(x / (360 * U) + 50, t * 1.1 + 8) * .45;
        const v = cl((1.02 - n - y / H) * 4.5 + .45), z = cl((m - .02 - y / H) * 5);
        if (v > .03) { const r = q * .64 * Math.sqrt(v); niv.moveTo(x + r, y); niv.arc(x, y, r, 0, TAU); }
        if (z > .03) { const r = q * .64 * Math.sqrt(z); osc.moveTo(x + r, y); osc.arc(x, y, r, 0, TAU); }
      }
      g.fillStyle = b; g.fill(niv); g.fillStyle = k; g.fill(osc); ancla(g, sobre(b));
    },
    chat(g, t, d, s) {
      const p = col(s.color, C.principal); fondo(g, col(s.fondo, C.claro)); const px = 42 * U, m = s.mensajes || ['¿Ya llegó?', '¿Hola?'];
      const lado = min(330 * U, W * .36);
      m.slice(0, 2).forEach((x, i) => { const a = tw(t, i * d * .38, .22, E.out); if (!a) return; const w = medir(g, x, px, 550) + 60 * U, y = CY + (i ? 1 : -1) * 200 * U; g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 24 * U); tarjeta(g, AX - lado, y - 46 * U, w, 92 * U, 28 * U, '#ffffff'); txt(g, x, AX - lado + 30 * U, y, px, { al: 'left', w: 550, c: '#141418' }); g.restore(); });
      const b = 1 + .06 * exp(-t * 14); placa(g, p, 210 * U * b, 160 * U * b, 42 * U); ancla(g, sobre(p));
    },
    plano(g, t, d, s) {
      const f = col(s.fondo, C.claro), k = sobre(f), a = tw(t, 0, d * .75), q = S * 1.05; fondo(g, f); g.save(); g.setLineDash([7 * U, 7 * U]); g.globalAlpha = .55;
      for (let i = -2; i < 2; i++) { const o = (i + .5) * q; linea(g, AX + o, 0, AX + o, H * a, 2 * U, C.principal); linea(g, 0, CY + o, W * a, CY + o, 2 * U, C.principal); } g.restore();
      for (let i = -1; i < 2; i++) { const b = tw(t, .1 + i * .05, .2); linea(g, AX + (i - .42) * q, CY - 2.1 * q, AX + (i - .42 + .84 * b) * q, CY - 2.1 * q, 3 * U, k); txt(g, '1x', AX + i * q, CY - 2.35 * q, 25 * U, { c: k, a: b, ls: 0 }); } ancla(g, k);
    },
    rodillo(g, t, d, s) {
      const f = col(s.fondo, C.oscuro), k = sobre(f), v = s.valores || ['120.00', '89.90', '450.00', '1,250.00'], px = min(86 * U, W * .062), lh = px * 1.42; fondo(g, f);
      const fin = v.length * 2 + (s.elegido ?? v.length - 1), pos = mix(fin - 9, fin, tw(t, 0, d * .8)), x = AX + S * .75;
      for (let i = floor(pos) - 5; i <= pos + 6; i++) { const y = CY + (i - pos) * lh, q = abs(i - pos), n = v[((i % v.length) + v.length) % v.length]; const w = txt(g, n, x, y, px, { al: 'left', f: MONO, c: k, a: q < .5 ? 1 : cl(.5 - q * .085), w: 500, ls: -.03, max: W - x - 110 * U }); if (s.unidad) txt(g, s.unidad, x + w + 14 * U, y + px * .14, px * .42, { al: 'left', c: k, a: q < .5 ? .7 : .2 }); }
      ancla(g, k);
    },
    titular(g, t, d, s) {
      const f = col(s.fondo, C.principal), k = C.oscuro, p = (s.texto || B.marca.nombre), px = VERT ? H * .27 : H * .52, w = medir(g, p + ' ', px, 700, -.05), v = -t * 130 * U; fondo(g, f);
      const x = AX - w * .55; for (let i = 0; i < 3; i++) { txt(g, p, x + v + i * w, CY - px * .5, px, { al: 'left', c: k, w: 700, ls: -.05 }); g.save(); g.setLineDash([14 * U, 8 * U]); txt(g, p, x + v * 1.2 + i * w, CY + px * .54, px, { al: 'left', c: k, w: 700, ls: -.05, stroke: 6 * U }); g.restore(); txt(g, p, x + v * 1.2 + i * w, CY + px * .54, px, { al: 'left', c: f, w: 700, ls: -.05 }); }
      ancla(g, sobre(f));
    },
    ondas(g, t, d, s) {
      const a = col(s.color, C.principal), b = col(s.fondo, C.oscuro), q = 52 * U, off = (t * 1.9) % 2, n = Math.ceil(hypot(W, H) / 2 / q) + 3; fondo(g, b);
      for (let i = n + (n & 1); i > 0; i--) { const r = (i + off - 1) * q, c = i & 1 ? b : a; if (r <= 0) continue; if (path) { const k = S / max(vb[2], vb[3]); g.save(); g.translate(AX, CY); g.scale(k, k); g.translate(-vb[0] - vb[2] / 2, -vb[1] - vb[3] / 2); g.lineJoin = g.lineCap = 'round'; g.lineWidth = (2 * r) / k + (B.marca.simbolo.grosor || 0); g.strokeStyle = g.fillStyle = c; g.stroke(path); if (!B.marca.simbolo.grosor) g.fill(path); g.restore(); } else circ(g, AX, CY, r + S * .55, c); }
      if (path) { const k = sobre(b); ancla(g, k); } else { circ(g, AX, CY, S * .85, b); ancla(g, sobre(b)); }
    },
    fila(g, t, d, s) {
      const f = col(s.fondo, C.oscuro), k = sobre(f); fondo(g, f); const n = s.palabras || ['pide', 'paga', 'listo', 'recibe', 'repite', 'comparte'], h = Math.ceil(n.length / 2), largo = ps => ps.reduce((a, p) => a + medir(g, p, 50 * U, 550) + 38 * U, 0), px = 50 * U * min(1, (W * .46 - S * .85) / max(largo(n.slice(0, h)), largo(n.slice(h)))), act = floor(t / d * h);
      const lado = (ps, dir) => { let x = AX + dir * S * .85; ps.forEach((p, i) => { const on = dir < 0 ? i === 0 : act > 0 && i < act; txt(g, p, x, CY, px, { al: dir < 0 ? 'right' : 'left', c: k, a: on ? 1 : max(.12, .5 - i * .14), w: 550 }); x += dir * (medir(g, p, px, 550) + .76 * px); }); };
      lado(n.slice(0, h).reverse(), -1); lado(n.slice(h), 1); ancla(g, contra(f, C.secundario) > 3 ? C.secundario : k);
    },
    pila(g, t, d, s) {
      const f = col(s.fondo, C.secundario), k = sobre(f), n = s.palabras || ['enviado', 'sent', 'envoyé', 'gesendet', 'inviato'], px = 62 * U, lh = 82 * U, pos = mix(0, 3, tw(t, 0, d, E.io)); fondo(g, f);
      for (let i = -9; i < 10; i++) { const y = (i - (pos % 1)) * lh; const j = i + floor(pos); txt(g, n[((j % n.length) + n.length) % n.length], AX - S * .5, CY + y, px, { al: 'left', c: k, a: cl(1.15 - abs(y) / (430 * U), .08) * cl((abs(y) - 72 * U) / (26 * U)), w: 550 }); }
      ancla(g, k);
    },
    ficha(g, t, d, s) {
      const p = col(s.color, C.principal), f = col(s.fondo, C.claro), k = sobre(f), a = tw(t, 0, .2); fondo(g, f); const q = 270 * U; placa(g, p, q, q, 62 * U); ancla(g, sobre(p), S * 1.25);
      const l = s.lineas || [B.marca.nombre, p.toUpperCase(), hex(p).join(' ')];
      if (VERT) l.forEach((x, i) => txt(g, x, AX, CY + q * .5 + (70 + i * 46) * U, 34 * U, { c: k, w: i ? 450 : 700, a, ls: -.01 }));
      else l.forEach((x, i) => txt(g, x, AX + q * .5 + 52 * U, CY + (i - (l.length - 1) / 2) * 50 * U, 36 * U, { al: 'left', c: k, w: i ? 450 : 700, a, ls: -.01 }));
    },
    mosaico(g, t, d, s) {
      const q = 180 * U, pal = [C.principal, C.secundario, C.oscuro, C.claro, C.acento], L = (s.texto || B.marca.nombre) + ' ', nx = Math.ceil(W / q / 2) + 2, ny = Math.ceil(H / q / 2) + 1;
      for (let j = -ny; j <= ny; j++) { const paso = floor(t / (60 / B.bpm / 4)) * (j % 2 ? 1 : -1); for (let i = -nx; i <= nx; i++) { const n = i + paso + 400, c = pal[floor(rnd(floor((n + j * 3) / 2) * 31 + j * 977) * 5)]; const centro = !i && !j; g.fillStyle = centro ? C.oscuro : c; g.fillRect(AX + (i - .5) * q - 1, CY + (j - .5) * q - 1, q + 2, q + 2); if (!centro) txt(g, L[(n + j * 2 + 400) % L.length], AX + i * q, CY + j * q, 84 * U, { c: sobre(c), w: 550 }); } }
      ancla(g, sobre(C.oscuro));
    },
    teclas(g, t, d, s) {
      const p = col(s.color, C.principal), q = 214 * U, h = seg(t, 0, .09) - seg(t, .1, .22); fondo(g, C.oscuro); const k = sobre(C.oscuro);
      ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM,.-'].forEach((r, j) => { for (let i = 0; i < 10; i++) { const x = AX + (i - 5 + (j - 1) * .28) * q, y = CY + (j - 1) * q, on = j === 1 && i === 5, e = on ? 8 * U * h : 0; g.save(); g.globalAlpha = on ? 1 : .11; rr(g, x - q * .46, y - q * .46 + 7 * U, q * .92, q * .92, 26 * U, on ? C.secundario : k); g.globalAlpha = on ? 1 : .09; rr(g, x - q * .46, y - q * .46 + e, q * .92, q * .9, 26 * U, on ? p : k); g.restore(); if (!on) txt(g, r[i], x - q * .27, y - q * .25, 34 * U, { c: k, a: .55 }); } });
      ancla(g, sobre(p));
    },
    foto(g, t, d, s) { // duotono con tramado; sin imagen genera un paisaje de nubes
      const cw = Math.round(W / (5 * U)), ch = Math.round(H / (5 * U)), id = 'k' + s.i, z = foto.c ||= {}, L = z[id] ||= (() => { const c = mk(cw, ch), q = c.getContext('2d', { willReadFrequently: true }), v = new Float32Array(cw * ch); if (s.imagen && imgs[s.imagen]) { foto(q, imgs[s.imagen], 0, 0, cw, ch, 1.04); const p = q.getImageData(0, 0, cw, ch).data; for (let i = 0; i < v.length; i++) v[i] = (p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11) / 255; } else for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const e = fbm(x / 60 + 4, y / 45); v[y * cw + x] = cl((fbm(x / 70 + e * 2.4, y / 50 + e * 1.7) - .3) * 2.5); } return v; })();
      const c = foto.t ||= mk(cw, ch), q = c.getContext('2d'), im = q.createImageData(cw, ch), R = [C.oscuro, C.principal, C.secundario, C.claro].map(hex), by = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dx = floor(t * 14);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const v = L[y * cw + min(cw - 1, x + (s.imagen ? 0 : dx))] * 3 * smooth(cl((hypot((x + .5) * W / cw - AX, (y + .5) * H / ch - CY) - S * .55) / (S * 1.1))) + (by[(y & 3) * 4 + (x & 3)] / 16 - .47) * .9, r = R[cl(Math.round(v), 0, 3)], o = (y * cw + x) * 4; im.data[o] = r[0]; im.data[o + 1] = r[1]; im.data[o + 2] = r[2]; im.data[o + 3] = 255; }
      q.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, W, H); g.imageSmoothingEnabled = true; ancla(g, sobre(C.oscuro));
    },
    pausa(g, t, d, s) { const f = col(s.fondo, C.oscuro); fondo(g, f); ancla(g, sobre(f)); },
    cierre(g, t, d, s) { // el símbolo que sostuvo la película se aparta y revela el nombre
      const f = col(s.fondo, C.oscuro), k = sobre(f), a = tw(t, .06, .5, E.io), n = B.marca.nombre, px0 = 190 * U; fondo(g, f); g.save();
      const sz = mix(S, 150 * U, a), libre = W * .84 - sz * 1.3, px = min(px0, px0 * libre / medir(g, n, px0, 700)), wn = medir(g, n, px, 700), tot = sz * 1.3 + wn, x0 = CX - tot / 2, sx = mix(AX, x0 + sz / 2, a), y = CY - (s.lema || s.cta ? (VERT ? 170 : 60) * U * a : 0);
      g.save(); g.beginPath(); g.rect(sx + sz * .62, 0, W, H); g.clip(); txt(g, n, x0 + sz * 1.3 - (1 - a) * wn * .5, y, px, { al: 'left', c: k, w: 700, a: cl(a * 1.6 - .3) }); g.restore();
      simbolo(g, sx, y, sz, contra(f, C.secundario) > 3 ? C.secundario : k); g.restore(); pie(g, t - .5, y + 175 * U, s, f);
    },

    // ---------- escenas: "historia" (un objeto viaja por toda la película) ----------
    producto(g, t, d, s) {
      const f = col(s.fondo, C.claro); fondo(g, f); const e = tw(t, -.1, .9, E.io), fan = tw(t, .5, .8, E.spring) * (1 - tw(t, d - .35, .35, E.io)), sal = tw(t, d - .4, .4, E.in), P = prod(), k = mix(3.6, 1, e);
      const x = ALTO ? CX : mix(CX, W * .7, e), y = ALTO ? mix(CY, Z.y + Z.h * .78, e) : CY;
      if (s.titular) { g.save(); g.globalAlpha = 1 - sal; if (ALTO) cinetico(g, s.titular, CX, Z.y + Z.h * .12, 150 * U, t, .35, { c: sobre(f), alto: Z.h * .3 }); else cinetico(g, s.titular, W * .08, CY, 210 * U, t, .35, { c: sobre(f), al: 'left', ancho: W * .42 }); g.restore(); }
      const fin = panel(), px = mix(x, fin.px, sal), py = mix(y, fin.py, sal), kk = mix(k * (ALTO ? .84 : 1), fin.pk, sal), rot = mix(.42, 0, e) + .05 * sin(t * 3) * (1 - sal);
      [[1, C.acento], [-1, C.secundario]].forEach(([q, c]) => { if (fan > .01) carta(g, px + q * 175 * U * fan, py + 26 * U * fan, kk * .9, rot + q * .2 * fan, P, c); }); carta(g, px, py, kk, rot, P, C.principal);
    },
    accion(g, t, d, s) {
      const f = col(s.fondo, C.claro), q = panel(), a = tw(t, 0, .4), n = s.filas || [['Cantidad', '1', '2'], ['Total', '$450', '$900']], c1 = d * .42, c2 = d * .8, ap = seg(t, c2 - .05, c2) - seg(t, c2 + .02, c2 + .14), roll = tw(t, c1, .32); fondo(g, f);
      g.save(); g.globalAlpha = a; tarjeta(g, q.x, q.y, q.w, q.h, 56 * U, '#ffffff'); g.restore(); carta(g, q.px, q.py, q.pk, 0, prod(), C.principal);
      g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 30 * U); const tx = q.tx, tw_ = q.tw, ink = '#12131a'; simbolo(g, tx + 24 * U, q.ty, 48 * U, C.principal); txt(g, B.marca.nombre, tx + 62 * U, q.ty, 34 * U, { al: 'left', c: ink, max: tw_ - 70 * U }); txt(g, s.titulo || prod().nombre, tx, q.ty + 84 * U, 62 * U, { al: 'left', c: ink, w: 700, max: tw_ });
      n.slice(0, 3).forEach((r, i) => { const y = q.ty + (170 + i * (VERT ? 66 : 84)) * U; txt(g, r[0], tx, y, 34 * U, { al: 'left', c: '#626777', w: 480 }); g.save(); g.beginPath(); g.rect(tx, y - 28 * U, tw_ + 4 * U, 56 * U); g.clip(); txt(g, r[1], tx + tw_, y - (r[2] ? roll * 60 * U : 0), 38 * U, { al: 'right', c: ink }); if (r[2]) txt(g, r[2], tx + tw_, y + (1 - roll) * 60 * U, 38 * U, { al: 'right', c: ink }); g.restore(); }); g.restore();
      const z = 1 - .06 * ap; g.save(); g.globalAlpha = a; g.translate(q.bx, q.by); g.scale(z, z); rr(g, -q.bw / 2, -q.bh / 2, q.bw, q.bh, 30 * U, C.principal); txt(g, s.boton || 'Comprar', 0, 0, 44 * U, { c: sobre(C.principal), max: q.bw * .86 }); g.restore();
      const m1 = tw(t, .12, c1 - .16, E.io), m2 = tw(t, c1 + .12, c2 - c1 - .16, E.io), hx = tx + tw_ + 8 * U, hy = q.ty + 186 * U; cursor(g, mix(mix(W * 1.05, hx, m1), q.bx + 60 * U, m2), mix(mix(H * .85, hy, m1), q.by + 8 * U, m2), 3 * U * (1 - .12 * (ap + seg(t, c1 - .05, c1) - seg(t, c1, c1 + .12))));
    },
    confirmacion(g, t, d, s) { // el botón se vuelve el mundo
      const q = panel(), a = tw(t, 0, .42, E.io), k = sobre(C.principal); fondo(g, C.claro); if (a < 1) { tarjeta(g, q.x, q.y, q.w, q.h, 56 * U, '#ffffff'); carta(g, q.px, q.py, q.pk, 0, prod(), C.principal); }
      const x = mix(q.bx, CX, a), y = mix(q.by, CY, a), R = hypot(W, H) * .56; rr(g, x - mix(q.bw / 2, R, a), y - mix(q.bh / 2, R, a), mix(q.bw, 2 * R, a), mix(q.bh, 2 * R, a), mix(30 * U, R, a), C.principal);
      for (let i = 0; i < 3; i++) { const v = seg(t, .2 + i * .09, .95 + i * .09); if (v > 0 && v < 1) { g.save(); g.globalAlpha = (1 - v) * .6; g.beginPath(); g.arc(CX, CY, (150 + E.out(v) * (330 + i * 70)) * U, 0, TAU); g.lineWidth = 4 * U; g.strokeStyle = k; g.stroke(); g.restore(); } }
      const e = tw(t, .16, .55, E.spring), sal = s.texto ? tw(t, d - .22, .22, E.in) : 0; circ(g, CX, CY, 150 * U * e, C.acento); palomita(g, CX, CY, 150 * U * max(.001, e), seg(t, .3, .62), sobre(C.acento)); if (s.texto) txt(g, s.texto, CX, CY + 265 * U, 74 * U, { c: k, a: tw(t, .4, .25) * (1 - sal), max: Z.w });
    },
    conteo(g, t, d, s) { // la confirmación se encoge y es el primer punto de la multitud
      const z = tw(t, 0, .75, E.io), v = mix(.002, 1, tw(t, .45, d - 1, E.io)), N = s.hasta || 500; fondo(g, C.principal); g.save(); g.globalAlpha = z; fondo(g, C.oscuro); g.restore(); if (!puntos.p) puntos();
      const P = puntos.p, o = P[0], k = mix(150 / 15, 1, z); g.save(); g.translate(CX + o.x * z - o.x * k, CY + o.y * z - o.y * k); g.scale(k, k);
      P.forEach((p, i) => { const on = cl(v * P.length - i + (i ? 0 : 1)), r = 15 * U * (1 + .4 * sin(PI * on) * (on < 1 ? 1 : 0)); if (i && z < .25) return; g.globalAlpha = i ? cl((z - .25) * 2) : 1; circ(g, p.x, p.y, r, on > .3 ? [C.acento, C.secundario, C.acento][p.j % 3] : '#8b8aa533'); }); g.restore();
      const a = tw(t, .6, .3); const tq = floor(cuadro * 20) / 20, vq = tq >= d - .55 ? 1 : mix(.002, 1, tw(tq, .45, d - 1, E.io)); txt(g, floor(N * vq + .001).toLocaleString('es-MX'), CX, CY - 14 * U, 190 * U, { c: sobre(C.oscuro), w: 700, a, max: puntos.libre }); txt(g, s.etiqueta || '', CX, CY + 108 * U, 42 * U, { c: sobre(C.oscuro), w: 480, a: a * .8, max: puntos.libre * .8 });
    },
    celebracion(g, t, d, s) {
      const a = tw(t, 0, .42, E.io), f = col(s.fondo, C.claro); fondo(g, C.oscuro);
      [[C.acento, 0], [C.secundario, .04], [f, .08]].forEach(([c, r]) => { const v = tw(t, r, .42, E.io), w = W * 1.5 * v, h = H * 1.5 * v; if (v > 0) rr(g, CX - w / 2, CY - h / 2, w, h, (1 - v) * h, c); });
      for (let i = 0; i < 130; i++) { const an = rnd(i) * TAU, r = (.25 + rnd(i + 500) * .75) * hypot(W, H) * .56, o = tw(t, .14 + rnd(i + 900) * .1, .9), x = CX + cos(an) * r * o, y = CY + sin(an) * r * o + 190 * U * t * t, z = (12 + rnd(i + 70) * 26) * U; if (abs(x - CX) < Z.w * .52 && abs(y - CY) < 190 * U && t > .4) continue; g.save(); g.translate(x, y); g.rotate(t * (rnd(i + 3) - .5) * 9 + i); g.scale(1, cos(t * 5 + i)); g.globalAlpha = o; g.fillStyle = [C.principal, C.acento, C.secundario, C.oscuro][i % 4]; i % 5 ? g.fillRect(-z / 2, -z / 4, z, z / 2) : circ(g, 0, 0, z / 3, g.fillStyle); g.restore(); }
      cinetico(g, s.texto || '¡Listo!', CX, CY, 260 * U, t, .24, { c: sobre(f), alto: 360 * U });
    },
    bandas(g, t, d, s) { // cierre alterno: franjas diagonales y logo
      const f = C.principal, inc = W * .3; fondo(g, C.claro); [C.acento, C.secundario, C.oscuro, f].forEach((c, i) => { const y = mix(H + inc, -inc, tw(t, i * .06, .6, E.io)); g.beginPath(); g.moveTo(0, y + inc * .5); g.lineTo(W, y - inc * .5); g.lineTo(W, H * 3); g.lineTo(0, H * 3); g.fillStyle = c; g.fill(); });
      const k = sobre(f), a = tw(t, .42, .5), y = CY - (s.lema || s.cta ? (VERT ? 170 : 60) * U : 0), px = min(210 * U, 210 * U * W * .62 / medir(g, B.marca.nombre, 210 * U, 720)), w = medir(g, B.marca.nombre, px, 720), sz = px * .85, x = CX - (w + sz * 1.3) / 2; g.save(); g.beginPath(); g.rect(0, y - px * .75, W, px * 1.5); g.clip(); simbolo(g, x + sz / 2, y + (1 - a) * px * 1.4, sz, k); txt(g, B.marca.nombre, x + sz * 1.3, y + (1 - tw(t, .5, .5)) * px * 1.4, px, { al: 'left', c: k, w: 720 }); g.restore(); pie(g, t - .8, y + 175 * U, s, f);
    },

    // ---------- escenas de promoción ----------
    texto(g, t, d, s) { const f = col(s.fondo, C.oscuro); fondo(g, f); cinetico(g, s.texto, CX, VERT ? Z.y + Z.h / 2 : CY, (s.px || 200) * U, t, .02, { c: s.color ? col(s.color) : sobre(f), alto: Z.h * .8 }); },
    imagen(g, t, d, s) { fondo(g, C.oscuro); const a = tw(t, 0, .5, E.io), im = imgs[s.imagen]; if (im) { g.save(); const m = (1 - a) * .3; rr(g, W * m, H * m, W * (1 - 2 * m), H * (1 - 2 * m), (1 - a) * 90 * U); g.clip(); foto(g, im, 0, 0, W, H, 1.1 - .07 * tw(t, 0, d)); if (s.texto) { const y = g.createLinearGradient(0, H * .25, 0, H); y.addColorStop(0, C.oscuro + '00'); y.addColorStop(.75, C.oscuro + 'e6'); g.fillStyle = y; g.fillRect(0, 0, W, H); } g.restore(); } if (s.texto) cinetico(g, s.texto, CX, VERT ? Z.y + Z.h * .85 : H * .74, 130 * U, t, .25, { c: sobre(C.oscuro), alto: Z.h * .32 }); },
    oferta(g, t, d, s) {
      const f = col(s.fondo, C.principal), k = sobre(f), y = VERT ? Z.y + Z.h * .52 : CY, a = tw(t, 0, .45, E.spring); fondo(g, f); g.save(); g.translate(CX, y); g.scale(a, a); txt(g, s.grande || '-30%', 0, 0, 430 * U, { c: k, w: 850, ls: -.06, max: Z.w }); g.restore();
      if (s.antes) { const b = tw(t, .25, .25), w = txt(g, s.antes, CX, y - 285 * U, 80 * U, { c: k, w: 500, a: b * .85 }); linea(g, CX - w / 2 - 14 * U, y - 281 * U, CX - w / 2 - 14 * U + (w + 28 * U) * tw(t, .45, .25), y - 281 * U, 8 * U, k); } if (s.texto) txt(g, s.texto, CX, y + 275 * U, 64 * U, { c: k, a: tw(t, .35, .3), max: Z.w });
    },
    lista(g, t, d, s) {
      const f = col(s.fondo, C.claro), k = sobre(f), n = s.puntos || [], q = min(150 * U, Z.h * .72 / n.length), y0 = (VERT ? Z.y + Z.h / 2 : CY) - (n.length - (s.titulo ? 2 : 1)) * q / 2; fondo(g, f); if (s.titulo) txt(g, s.titulo, Z.x, y0 - q * 1.15, 96 * U, { al: 'left', c: k, w: 750, a: tw(t, 0, .2), max: Z.w });
      n.forEach((p, i) => { const a = tw(t, .15 + i * .16, .4), y = y0 + i * q; g.save(); g.globalAlpha = a; g.translate((1 - a) * 70 * U, 0); circ(g, Z.x + 40 * U, y, 38 * U, C.principal); palomita(g, Z.x + 40 * U, y, 40 * U, seg(t, .3 + i * .16, .55 + i * .16), sobre(C.principal)); txt(g, p, Z.x + 110 * U, y, 62 * U, { al: 'left', c: k, w: 600, max: Z.w - 110 * U }); g.restore(); });
    },

    // ---------- capas con fondo transparente ----------
    tercio(g, t, d, s) { const e = tw(t, 0, .5) * (1 - tw(t, d - .35, .35, E.in)), x = Z.x, h = 170 * U, y = VERT ? Z.y + Z.h - h : H * .86 - h, w = min(Z.w, max(medir(g, s.nombre || '', 62 * U, 720), medir(g, s.cargo || '', 38 * U, 500)) + 250 * U); g.save(); g.beginPath(); g.rect(x, y, w * e, h); g.clip(); rr(g, x, y, w, h, 34 * U, C.oscuro); rr(g, x, y, h, h, 34 * U, C.principal); simbolo(g, x + h / 2, y + h / 2, 84 * U, sobre(C.principal)); const k = sobre(C.oscuro), b = tw(t, .22, .4); txt(g, s.nombre || '', x + h + 36 * U, y + 62 * U + (1 - b) * 40 * U, 62 * U, { al: 'left', c: k, w: 720, a: b, max: w - h - 70 * U }); txt(g, s.cargo || '', x + h + 36 * U, y + 120 * U, 38 * U, { al: 'left', c: k, w: 500, a: tw(t, .34, .3) * .8, ls: -.02, max: w - h - 70 * U }); g.restore(); },
    boton(g, t, d, s) { const p = d * .5, on = seg(t, p, p + .08), e = tw(t, 0, .5, E.spring) * (1 - tw(t, d - .3, .3, E.in)), ap = seg(t, p - .07, p) - seg(t, p, p + .14), a = s.texto || 'Seguir', b = s.despues || 'Siguiendo', px = 60 * U, w = max(medir(g, a, px), medir(g, b, px)) + 210 * U, y = VERT ? Z.y + Z.h * .9 : H * .82; if (e <= 0) return; g.save(); g.translate(CX, y); g.scale(e * (1 - .08 * ap), e * (1 - .08 * ap)); rr(g, -w / 2, -65 * U, w, 130 * U, 65 * U, on > .5 ? C.oscuro : C.principal); const k = sobre(on > .5 ? C.oscuro : C.principal); if (on > .5) palomita(g, -w / 2 + 75 * U, 0, 44 * U, seg(t, p, p + .3), C.acento); else simbolo(g, -w / 2 + 75 * U, 0, 60 * U, k); txt(g, on > .5 ? b : a, 38 * U, 0, px, { c: k }); g.restore(); const m = tw(t, .35, p - .45, E.io), fuera = tw(t, p + .25, .4, E.in); if (m > 0 && fuera < 1) cursor(g, CX + mix(420, 60, m) * U + fuera * 260 * U, y + mix(330, 14, m) * U + fuera * 300 * U, 3 * U); },
    etiqueta(g, t, d, s) { const e = tw(t, 0, .55, E.spring) * (1 - tw(t, d - .3, .3, E.in)), r = 190 * U, x = VERT ? Z.x + Z.w - r : W * .86, y = VERT ? Z.y + r : H * .26; if (e <= 0) return; g.save(); g.translate(x, y); g.scale(e, e); g.rotate(-.12); g.beginPath(); for (let i = 0; i < 36; i++) { const q = i / 36 * TAU + t * .25, l = r * (i & 1 ? .89 : 1); g.lineTo(cos(q) * l, sin(q) * l); } g.closePath(); g.fillStyle = C.acento; g.fill(); const k = sobre(C.acento); txt(g, s.grande || '-30%', 0, -8 * U, 118 * U, { c: k, w: 850, max: r * 1.55 }); if (s.texto) txt(g, s.texto, 0, 74 * U, 36 * U, { c: k, max: r * 1.2 }); g.restore(); },

    // ---------- láminas fijas (posts y carruseles) ----------
    portada(g, t, d, s) { base(g, s, C.principal); parrafo(g, s.titulo, 168, .5, s, s.texto); },
    punto(g, t, d, s) { base(g, s, C.claro); const k = sobre(col(s.fondo, C.claro)); if (s.numero) txt(g, s.numero, marco.x, marco.y + 230 * U, 220 * U, { al: 'left', c: contra(col(s.fondo, C.claro), C.principal) > 2 ? C.principal : k, w: 850 }); parrafo(g, s.titulo, 104, .62, s, s.texto); },
    dato(g, t, d, s) { base(g, s, C.oscuro); const k = sobre(col(s.fondo, C.oscuro)); txt(g, s.grande, marco.x, marco.y + marco.h * .4, 400 * U, { al: 'left', c: k, w: 850, ls: -.06, max: marco.w }); const o = ajustar(g, s.texto || '', 58 * U, marco.w, marco.h * .26, 520, 1.25); o.l.forEach((l, i) => txt(g, l, marco.x, marco.y + marco.h * .68 + i * o.px * 1.25, o.px, { al: 'left', c: k, w: 520, ls: -.02 })); },
    cita(g, t, d, s) { base(g, s, C.secundario); const k = sobre(col(s.fondo, C.secundario)); txt(g, '“', marco.x - 14 * U, marco.y + 190 * U, 380 * U, { al: 'left', c: k, w: 850 }); parrafo(g, s.texto, 92, .56, s, s.autor); },
    llamada(g, t, d, s) { base(g, s, C.principal); const k = sobre(col(s.fondo, C.principal)); parrafo(g, s.titulo, 150, .42, s, s.texto); if (s.boton) { const w = min(marco.w, medir(g, s.boton, 50 * U) + 110 * U); rr(g, marco.x, marco.y + marco.h * .8, w, 118 * U, 59 * U, k); txt(g, s.boton, marco.x + w / 2, marco.y + marco.h * .8 + 59 * U, 50 * U, { c: sobre(k), max: w - 60 * U }); } },
  };

  const marco = { x: Z.x, y: VERT && H / W > 1.6 ? Z.y : W * .08, w: Z.w, h: VERT && H / W > 1.6 ? Z.h : H - W * .16 };
  function base(g, s, def) {
    const f = col(s.fondo, def), k = sobre(f); fondo(g, f);
    if (s.imagen && imgs[s.imagen]) { foto(g, imgs[s.imagen], 0, 0, W, H); g.save(); g.globalAlpha = .72; fondo(g, f); g.restore(); }
    else if (s.adorno !== false) { g.save(); g.globalAlpha = .09; simbolo(g, W * .9, H * .86, 720 * U, k); g.restore(); }
    simbolo(g, marco.x + 28 * U, marco.y + 24 * U, 56 * U, k); txt(g, B.marca.nombre, marco.x + 72 * U, marco.y + 26 * U, 38 * U, { al: 'left', c: k });
    const n = B.escenas.length; if (n > 1) txt(g, `${s.i + 1}/${n}`, marco.x + marco.w, marco.y + 26 * U, 34 * U, { al: 'right', c: k, w: 500, a: .75, ls: 0 });
  }
  function parrafo(g, s, px, pos, esc, sub) {
    const f = esc.fondo ? col(esc.fondo) : { portada: C.principal, punto: C.claro, cita: C.secundario, llamada: C.principal }[esc.tipo], k = sobre(f), o = ajustar(g, s || '', px * U, marco.w, marco.h * .44, 760), sb = sub ? ajustar(g, sub, 50 * U, marco.w, marco.h * .24, 480, 1.3) : null, h = o.l.length * o.px * 1.04; let y = marco.y + marco.h * pos - h / 2 + o.px / 2;
    o.l.forEach(l => { txt(g, l, marco.x, y, o.px, { al: 'left', c: k, w: 760 }); y += o.px * 1.04; }); if (sb) { y += 12 * U; sb.l.forEach(l => { txt(g, l, marco.x, y, sb.px, { al: 'left', c: k, w: 480, ls: -.02, a: .9 }); y += sb.px * 1.3; }); }
  }
  function pie(g, t, y, s, f) { const k = sobre(f), a = tw(t, 0, .35); if (a <= 0) return; if (s.lema) txt(g, s.lema, CX, y, 54 * U, { c: k, w: 500, a: a * .9, max: Z.w, ls: -.02 }); if (s.cta) { const px = 46 * U, w = min(Z.w, medir(g, s.cta, px) + 110 * U), yy = y + (s.lema ? 125 : 10) * U, b = tw(t, .15, .4, E.spring); g.save(); g.translate(CX, yy); g.scale(b, b); rr(g, -w / 2, -54 * U, w, 108 * U, 54 * U, C.acento); txt(g, s.cta, 0, 0, px, { c: sobre(C.acento), max: w - 60 * U }); g.restore(); } }
  const prod = () => B.producto || { nombre: B.marca.nombre };
  // Geometría compartida del panel: "producto" termina y "confirmacion" empieza justo aquí.
  function panel() {
    if (VERT) { const w = Z.w, h = 990 * U, x = CX - w / 2, y = min(Z.y + 10 * U, CY - h / 2 + 60 * U), hh = max(y, H * .5 - h * .62); return { x, y: hh, w, h, px: CX, py: hh + 235 * U, pk: .6, tx: x + 60 * U, tw: w - 120 * U, ty: hh + 500 * U, bx: CX, by: hh + h - 105 * U, bw: w - 120 * U, bh: 120 * U }; }
    const w = min(W * .88, 1260 * U), h = 700 * U, x = CX - w / 2, y = CY - h / 2, pw = 380 * U; return { x, y, w, h, px: x + 55 * U + pw / 2, py: CY, pk: .94, tx: x + pw + 115 * U, tw: w - pw - 175 * U, ty: y + 95 * U, bx: x + pw + 115 * U + (w - pw - 175 * U) / 2, by: y + h - 110 * U, bw: w - pw - 175 * U, bh: 120 * U };
  }
  function carta(g, x, y, k, rot, p, c) {
    const w = 400 * U, h = 580 * U; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); tarjeta(g, -w / 2, -h / 2, w, h, 38 * U, c); const im = imgs[p.imagen], t = sobre(c); g.save(); rr(g, -w / 2, -h / 2, w, h, 38 * U); g.clip();
    if (im) { foto(g, im, -w / 2, -h / 2, w, h * .7); } else { for (let i = 7; i > 0; i--) { g.save(); g.globalAlpha = .13; circ(g, w * .12, -h * .1, i * 46 * U, i & 1 ? t : c); g.restore(); } simbolo(g, w * .02, -h * .12, 190 * U, t); }
    txt(g, p.nombre, -w / 2 + 34 * U, h * .285, 52 * U, { al: 'left', c: t, w: 720, max: w - 68 * U }); txt(g, p.detalle || '', -w / 2 + 34 * U, h * .4, 30 * U, { al: 'left', c: t, w: 500, a: .85, max: w * .5 }); txt(g, p.precio || '', w / 2 - 34 * U, h * .4, 48 * U, { al: 'right', c: t, w: 720, max: w * .4 }); g.restore(); g.restore();
  }
  function puntos() { // pista ovalada adaptada al formato
    const P = [], paso = 43 * U, n = 6, rx = W / 2 - 80 * U, ry = (VERT ? min(H * .32, rx * 1.35) : H / 2 - 80 * U); for (let j = 0; j < n; j++) { const a = rx - j * paso, b = ry - j * paso, r = min(a, b), sx = a - r, sy = b - r, L = TAU * r + 4 * (sx + sy), m = floor(L / paso); for (let i = 0; i < m; i++) { let l = i / m * L, x, y; const tr = [[2 * sx, q => [q - sx, -b]], [r * PI / 2, q => [sx + r * sin(q / r), -sy - r * cos(q / r)]], [2 * sy, q => [a, q - sy]], [r * PI / 2, q => [sx + r * cos(q / r), sy + r * sin(q / r)]], [2 * sx, q => [sx - q, b]], [r * PI / 2, q => [-sx - r * sin(q / r), sy + r * cos(q / r)]], [2 * sy, q => [-a, sy - q]], [r * PI / 2, q => [-sx - r * cos(q / r), -sy - r * sin(q / r)]]]; for (const [len, fn] of tr) { if (l <= len) { [x, y] = fn(l); break; } l -= len; } if (x === undefined) continue; P.push({ x, y, j, f: abs(Math.atan2(x, -y)) + j * .1 + rnd(i * 13 + j) * .05 }); } }
    P.sort((a, b) => a.f - b.f); puntos.p = P; puntos.libre = 2 * (rx - n * paso) - 40 * U;
  }

  // ---------- ayudas compartidas por los estilos de motor/estilos ----------
  // Letras que entran una por una. x es el borde izquierdo.
  function letras(g, s, x, y, px, t, t0, o = {}) {
    const w = o.w || 600, ls = o.ls ?? -.04, paso = o.paso ?? .03, dur = o.dur || .4; s = String(s);
    for (let i = 0; i < s.length; i++) { const a = tw(t, t0 + i * paso, dur); if (a <= 0 || s[i] === ' ') continue; const xx = x + medir(g, s.slice(0, i), px, w, ls); g.save(); g.translate(xx, y + (1 - a) * px * (o.sube ?? .5)); g.rotate((1 - a) * (o.giro ?? .18)); txt(g, s[i], 0, 0, px, { al: 'left', c: o.c, w, ls, a: a * (o.a ?? 1), f: o.f }); g.restore(); }
  }
  // Texto que se teclea, con cursor.
  function tecleo(g, s, x, y, px, n, t, o = {}) { const v = String(s).slice(0, max(0, floor(n))); const w = v ? txt(g, v, x, y, px, { al: 'left', w: 450, ls: -.02, ...o }) : 0; if (o.cur && (n < s.length || (t * 2.2) % 1 < .55)) { g.fillStyle = o.cur; g.fillRect(x + w + px * .06, y - px * .55, max(2, px * .06), px * 1.05); } return w; }
  const mezcla = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], cl(t))).toString(16).padStart(2, '0')).join(''); };
  const alfa = (c, a) => c + Math.round(cl(a) * 255).toString(16).padStart(2, '0');
  function luz(g, x, y, r, c, a = 1) { if (r <= 0) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, alfa(c, a)); q.addColorStop(.35, alfa(c, a * .42)); q.addColorStop(1, alfa(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  function grano(g, a = .05) { const c = grano.c ||= (() => { const c = mk(256, 256), q = c.getContext('2d'), d = q.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = rnd(i + 9e5) * 255; d.data.set([v, v, v, 255], i * 4); } q.putImageData(d, 0, 0); return c; })(); g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }
  // Letra pesada que llena exactamente la caja: elige el ancho de la fuente y ajusta el resto.
  const ANCHOS = ['extra-condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded'], cajas = {};
  function bloque(g, s, x, y, w, h, c) {
    s = String(s); if (h < 1 || w < 1 || !s.trim()) return; const fam = B.marca.fuente ? F : 'Bloque, Marca, sans-serif', k = cajas[s] ||= ANCHOS.map(st => { g.save(); g.font = `900 200px ${fam}`; g.fontStretch = st; g.letterSpacing = '-4px'; const m = g.measureText(s); g.restore(); return { st, l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent }; });
    const m = k.reduce((p, q) => abs(Math.log(q.w / q.h / (w / h))) < abs(Math.log(p.w / p.h / (w / h))) ? q : p); g.save(); g.translate(x, y); g.scale(w / m.w, h / m.h); g.font = `900 200px ${fam}`; g.fontStretch = m.st; g.letterSpacing = '-4px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(s, m.l, m.a); g.restore();
  }
  // Arte de relleno para tarjetas y ventanas sin imagen.
  function arte(g, x, y, w, h, i, im) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); if (im && imgs[im]) { foto(g, imgs[im], x, y, w, h); g.restore(); return; }
    const P = [C.principal, C.acento, C.secundario, C.claro, C.oscuro], a = P[i % 5], b = P[(i + 1 + (i % 3)) % 5], q = min(w, h); g.fillStyle = a; g.fillRect(x, y, w, h);
    if (i % 4 === 0) for (let j = 6; j > 0; j--) circ(g, x + w * .5, y + h * .55, q * .11 * j, j & 1 ? a : b);
    else if (i % 4 === 1) for (let j = -1; j < 9; j++) { g.beginPath(); for (let u = 0; u <= 24; u++) g.lineTo(x + w * u / 24, y + h * j / 7 + sin(u * .8 + j) * q * .05); g.lineWidth = q * .045; g.strokeStyle = b; g.stroke(); }
    else if (i % 4 === 2) { circ(g, x + w * .5, y + h * .42, q * .3, b); g.fillStyle = mezcla(a, b, .5); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h * .75); g.quadraticCurveTo(x + w * .35, y + h * .5, x + w * .62, y + h * .74); g.quadraticCurveTo(x + w * .8, y + h * .88, x + w, y + h * .68); g.lineTo(x + w, y + h); g.fill(); }
    else { for (let j = 0; j < 5; j++) for (let l = 0; l < 7; l++) if ((j + l) & 1) { g.fillStyle = b; g.fillRect(x + w * j / 5, y + h * l / 7, w / 5 + 1, h / 7 + 1); } }
    if (i % 4 !== 1) simbolo(g, x + w * .5, y + h * (i % 4 === 2 ? .42 : .55), q * .26, sobre(i % 4 === 2 ? b : a)); g.restore();
  }
  const K = { B, W, H, U, CX, CY, VERT, ALTO, C, F, MONO, Z, S, path, vb, imgs, TAU, cl, mix, seg, E, tw, rnd, mk, hex, lum, contra, sobre, col, smooth, noise, fbm, font, txt, medir, lineas, ajustar, fondo, rr, circ, linea, tarjeta, foto, simbolo, palomita, cursor, cinetico, pie, letras, tecleo, mezcla, alfa, luz, grano, bloque, arte, cuadro: () => cuadro, sig: s => B.escenas[s.i + 1] };
  for (const f of window.ESCENAS || []) Object.assign(M, f(K));

  // ---------- reproducción ----------
  let acc = 0, cuadro = 0; const L = B.escenas.map((s, i) => { const o = { ...s, i, t0: acc, d: s.segundos }; acc += s.segundos; return o; });
  const out = document.getElementById('lienzo'), g2 = out.getContext('2d', { alpha: true }), buf = mk(W, H), gb = buf.getContext('2d');
  window.renderAt = t => {
    t = cl(t, 0, acc - 1e-4); const s = L.find(x => t < x.t0 + x.d) || L[L.length - 1], n = B.transparente || B.tipo === 'imagenes' || ['foto', 'pixeles'].includes(s.tipo) ? 1 : (B.muestras || 4); g2.globalAlpha = 1; g2.clearRect(0, 0, W, H); cuadro = t - s.t0; // las cifras cambian por cuadro, no por submuestra
    for (let i = 0; i < n; i++) { const tt = cl(t - s.t0 + ((i + .5) / n - .5) * .6 / B.fps * (n > 1 ? 1 : 0), 0, s.d - 1e-4); gb.setTransform(1, 0, 0, 1, 0, 0); gb.globalAlpha = 1; if (B.transparente) gb.clearRect(0, 0, W, H); gb.save(); M[s.tipo](gb, tt, s.d, s); gb.restore(); g2.globalAlpha = 1 / (i + 1); g2.drawImage(buf, 0, 0); }
  };
  window.TIPOS = Object.keys(M);
  const cargar = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('No se pudo cargar ' + u)); i.src = window.RECURSOS?.[u] || 'assets/' + u; });
  const listo = (async () => {
    await Promise.all([450, 600, 750, 850].map(w => document.fonts.load(`${w} 40px Marca`, 'Añ¿1')).concat(document.fonts.load('900 40px Bloque', 'Añ1')));
    const u = new Set(B.escenas.map(s => s.imagen).concat(B.producto?.imagen).filter(Boolean)); await Promise.all([...u].map(async x => { imgs[x] = await cargar(x); }));
    if (B.marca.simbolo?.imagen) sello = await cargar(B.marca.simbolo.imagen);
    window.renderAt(window.__ultimo || 0);
  })();
  window.__hf = window.__hf || {}; (window.__hf.buildReady ||= {}).motor = listo;
  window.addEventListener('hf-seek', e => { window.__ultimo = e.detail.time; window.renderAt(e.detail.time); e.detail.waitUntil?.(listo.then(() => window.renderAt(e.detail.time))); });
})();
