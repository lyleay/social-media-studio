// Estilo "resplandor": una frase en la oscuridad cambia de sentido; un punto de luz guía todo.
(window.ESCENAS ||= []).push(K => {
  const { W, H, U, CX, CY, ALTO, C, Z, B, cl, mix, seg, E, tw, rnd, mk, txt, medir, fondo, rr, circ, simbolo, pie, letras, tecleo, mezcla, alfa, luz, grano, arte, sobre, contra } = K, { sin, cos, PI, min, max, floor, abs, hypot } = Math, TAU = PI * 2;
  const PESO = 450, brillo = mezcla(C.principal, C.secundario, .6), noche = mezcla(C.oscuro, '#000000', .35), tinta = sobre(noche);
  // Dos brasas lentas arriba y abajo. T es el tiempo de la película, así no saltan entre escenas.
  function aura(g, T, k = 1) {
    fondo(g, noche); const R = max(W, H) * .62;
    for (const [x, y, f] of [[.58 + .16 * sin(T * .5), -.02, 0], [.42 - .16 * sin(T * .45 + 1), 1.02, 2]]) { g.save(); g.translate(W * x, H * y); g.scale(ALTO ? .95 : 1, ALTO ? .5 : .42); const r = R * (1 + .05 * sin(T + f)), q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, alfa(brillo, .82 * k)); q.addColorStop(.28, alfa(C.principal, .72 * k)); q.addColorStop(.65, alfa(C.principal, .24 * k)); q.addColorStop(1, alfa(C.principal, 0)); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
    grano(g, .07);
  }
  const punto = (g, x, y, r, k = 1) => { luz(g, x, y, r * 9 + 60 * U, C.principal, .75 * k); circ(g, x, y, r, '#ffffff'); };
  const geoRueda = (g, s) => { const o = s.opciones || ['Ideas', 'Bocetos', 'Pruebas', 'Entregas'], p = s.palabra || B.marca.nombre, px0 = 100 * U, hueco = 1.1, tot = (medir(g, p, px0, PESO) + max(...o.map(x => medir(g, x, px0, PESO)))) / px0 + hueco, px = min(px0, Z.w / tot), w = medir(g, p, px, PESO), x = CX - tot * px / 2; return { o, p, px, x, w, dot: x + w + hueco * px * .5, xo: x + w + hueco * px }; };

  return {
    frase(g, t, d, s) {
      const px0 = 96 * U, A = [s.inicio || '', s.fija || '', s.final || ''], D = [s.nuevoInicio || '', s.fija || '', s.nuevoFinal || ''], esp = .26;
      const plano = v => { if (ALTO) { const px = min(px0 * 1.1, ...v.filter(Boolean).map(x => px0 * Z.w / medir(g, x, px0, PESO))), n = v.map((x, i) => [x, i]).filter(([x]) => x); return { px, p: v.map((x, i) => { const j = n.findIndex(q => q[1] === i); return { x: CX - medir(g, x, px, PESO) / 2, y: CY + (j - (n.length - 1) / 2) * px * 1.25 }; }) }; } const an = q => v.filter(Boolean).reduce((a, x) => a + medir(g, x, q, PESO), 0) + (v.filter(Boolean).length - 1) * esp * q, px = min(px0, px0 * Z.w / an(px0)); let x = CX - an(px) / 2; return { px, p: v.map(y => { const o = { x, y: CY }; if (y) x += medir(g, y, px, PESO) + esp * px; return o; }) }; };
      const a = plano(A), b = plano(D), t1 = d * .27, t2 = d * .4, t3 = d * .64, sg = K.sig(s), junta = sg?.tipo === 'rueda' ? geoRueda(g, sg) : null, t4 = junta ? d - .75 : d + 9;
      aura(g, s.t0 + t, mix(.55, 1, tw(t, t3, .5))); const m = tw(t, t1, .6, E.io), m2 = tw(t, t3, .5, E.io), caja = m * (1 - m2), sale = tw(t, t4, .7, E.io);
      // La parte fija nunca desaparece: solo se acomoda.
      let n = 0; const pasoL = min(.035, t1 * .45 / A.join('').length), cy = CY - 62 * U, pxf = mix(mix(a.px, a.px, m), b.px, m2), fx = mix(mix(a.p[1].x, CX - medir(g, A[1], a.px, PESO) / 2, m), b.p[1].x, m2), fy = mix(mix(a.p[1].y, cy, m), b.p[1].y, m2);
      if (t < t1 + .5) { letras(g, A[0], a.p[0].x, a.p[0].y, a.px, t, 0, { c: tinta, w: PESO, paso: pasoL, a: 1 - tw(t, t1, .25) }); n = A[0].length; }
      if (t < t1) letras(g, A[1], fx, fy, pxf, t, A[0].length * pasoL, { c: tinta, w: PESO, paso: pasoL }); else txt(g, A[1], fx, fy, pxf, { al: 'left', c: tinta, w: PESO, a: 1 - sale });
      const f0 = (A[0].length + A[1].length) * pasoL, w2 = medir(g, A[2], a.px, PESO), cal = tw(t, f0 + A[2].length * pasoL + .1, .3), rompe = tw(t, t1, .7);
      if (rompe < 1) {
        letras(g, A[2], a.p[2].x, a.p[2].y, a.px, t, f0, { c: mezcla(tinta, brillo, cal), w: PESO, paso: pasoL, a: 1 - tw(t, t1, .2) });
        if (cal > 0 && t < t1 + .2) { const x = a.p[2].x - 18 * U, y = a.p[2].y - a.px * .62, w = w2 + 36 * U, h = a.px * 1.22, l = 24 * U * cal; g.save(); g.globalAlpha = cal * (1 - tw(t, t1, .2)); g.lineWidth = 3 * U; g.strokeStyle = brillo; for (const [u, v, i, j] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { g.beginPath(); g.moveTo(u + i * l, v); g.lineTo(u, v); g.lineTo(u, v + j * l); g.stroke(); } g.restore(); }
      }
      // La palabra se rompe en chispas y con ellas se forma la caja.
      const bw = min(Z.w, 1040 * U), bh = 128 * U, by = CY + 72 * U;
      if (rompe > 0 && rompe < 1) for (let i = 0; i < 34; i++) { const u = rnd(i + 40), v = rnd(i + 90), x0 = a.p[2].x + w2 * u, y0 = a.p[2].y + (v - .5) * a.px * .7, x1 = CX + (u - .5) * bw, y1 = by + (v - .5) * bh, ar = sin(PI * rompe) * (rnd(i + 7) - .5) * 260 * U; circ(g, mix(x0, x1, E.io(rompe)), mix(y0, y1, E.io(rompe)) + ar, (2.5 + 5 * rnd(i)) * U * (1 - rompe * .6), i % 3 ? tinta : brillo); }
      const ab = tw(t, t1 + .35, .45), q = s.pregunta || '', dentro = seg(t, t2, t3 - .4) * (q.length + 1);
      if (ab > 0 && m2 < 1) {
        const w = mix(bh * .6, bw, ab) * (1 - .8 * m2), h = bh * (1 - .35 * m2), x = mix(CX - w / 2, b.p[2].x + (medir(g, D[2], b.px, PESO) - w) / 2, m2), y = mix(by, b.p[2].y, m2) - h / 2; g.save(); g.globalAlpha = 1 - tw(t, t3 + .2, .3); luz(g, x + w / 2, y + h / 2, w * .42, C.principal, .3); rr(g, x, y, w, h, 34 * U, '#ffffff'); g.beginPath(); g.roundRect(x, y, w, h, 34 * U); g.clip();
        if (m2 < .3) { const o = K.ajustar(g, q, 52 * U, bw - 190 * U, bh, PESO, 1); tecleo(g, q, x + 44 * U, y + h / 2, o.l.length > 1 ? 52 * U * (bw - 190 * U) / medir(g, q, 52 * U, PESO) : 52 * U, dentro, t, { c: '#15120f', cur: C.principal }); const on = tw(t, t3 - .32, .12), r = 40 * U * (1 - .16 * sin(PI * seg(t, t3 - .2, t3))), bx = x + w - 66 * U, yy = y + h / 2; circ(g, bx, yy, r, mezcla('#15120f', C.principal, on)); g.strokeStyle = '#fff'; g.lineWidth = 5 * U; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx - 13 * U, yy - 2 * U); g.lineTo(bx, yy - 15 * U); g.lineTo(bx + 13 * U, yy - 2 * U); g.moveTo(bx, yy - 14 * U); g.lineTo(bx, yy + 16 * U); g.stroke(); } g.restore();
      }
      if (m2 > 0) {
        letras(g, D[0], b.p[0].x, b.p[0].y, b.px, t, t3 + .1, { c: tinta, w: PESO, paso: .02, a: 1 - sale }); const lleva = junta && D[2].replace(/[.!?]$/, '') === junta.p, w = medir(g, D[2], b.px, PESO), bri = tw(t, t3 + .2, .3) * (1 - tw(t, t3 + .9, .8));
        luz(g, b.p[2].x + w, b.p[2].y, 230 * U, C.principal, .85 * bri);
        if (sale <= 0 || !lleva) letras(g, D[2], b.p[2].x, b.p[2].y, b.px, t, t3 + .22, { c: mezcla(tinta, brillo, bri), w: PESO, paso: .02, a: 1 - sale });
        else txt(g, junta.p, mix(b.p[2].x, junta.x, sale), mix(b.p[2].y, CY, sale), mix(b.px, junta.px, sale), { al: 'left', c: tinta, w: PESO });
        if (junta && sale > 0) punto(g, mix(b.p[2].x + w, junta.dot, sale), mix(b.p[2].y + b.px * .3, CY, sale), 9 * U, sale);
      }
    },
    rueda(g, t, d, s) {
      const q = geoRueda(g, s), n = q.o.length, fin = tw(t, d - .45, .45, E.io), R = 900 * U, paso = (d - .55) / n, i0 = min(n - 1, floor(t / paso)), pos = min(n - 1, i0 + (i0 < n - 1 ? E.io(seg(t % paso, paso * .5, paso)) : 0)); aura(g, s.t0 + t, 1 - .5 * fin);
      txt(g, q.p, q.x, CY, q.px, { al: 'left', c: tinta, w: PESO, a: 1 - tw(t, d - .45, .25) });
      q.o.forEach((o, i) => { const k = i - pos, an = k * .145, ap = tw(t, .06 * i, .35); if (abs(k) > 6) return; g.save(); g.translate(q.xo - R * (1 - cos(an)), CY + R * sin(an)); g.rotate(an); txt(g, o, 0, 0, q.px, { al: 'left', c: tinta, w: PESO, a: ap * (1 - tw(t, d - .45, .25)) * (abs(k) < .5 ? 1 - abs(k) : max(.06, .5 - abs(k) * .085)) }); g.restore(); });
      punto(g, mix(q.dot, CX, fin), CY, mix(9, 16, fin) * U, .8 + .4 * fin);
    },
    carrusel(g, t, d, s) {
      const L = s.tarjetas || [{}, {}, {}], n = L.length * Math.ceil(6 / L.length), w = 430 * U, h = 560 * U, R = w / 2 / Math.tan(PI / n) + 34 * U, F = 2300 * U, y0 = CY - 24 * U, nace = tw(t, .1, .5, E.spring), abre = tw(t, .5, .7), fin = tw(t, d - .55, .5, E.in), esc = nace * (1 - fin * .97); aura(g, s.t0 + t, mix(.5, 1, nace) * (1 - fin * .75));
      if (nace < .4 || fin > .8) punto(g, CX, CY, 16 * U * (fin > .8 ? 1 : 1 + nace * 3), 1.2);
      const cara = i => (s.c ||= {})[i] ||= (() => { const o = L[i % L.length], c = mk(Math.round(w), Math.round(h * 1.32)), q = c.getContext('2d'); q.save(); q.beginPath(); q.roundRect(0, 0, w, h, 38 * U); q.clip(); arte(q, 0, 0, w, h, i % L.length, o.imagen); if (o.titulo) { const z = q.createLinearGradient(0, h * .55, 0, h); z.addColorStop(0, '#00000000'); z.addColorStop(1, '#000000d0'); q.fillStyle = z; q.fillRect(0, 0, w, h); txt(q, o.titulo, 34 * U, h - 58 * U, 48 * U, { al: 'left', c: '#ffffff', w: 650, max: w - 68 * U }); } q.restore(); q.save(); q.translate(0, h * 2 + 10 * U); q.scale(1, -1); q.drawImage(c, 0, 0, w, h, 0, 0, w, h); q.restore(); q.globalCompositeOperation = 'destination-in'; const z = q.createLinearGradient(0, h, 0, h * 1.32); z.addColorStop(0, '#0000004d'); z.addColorStop(1, '#00000000'); q.fillStyle = '#000'; const r = mk(c.width, c.height), v = r.getContext('2d'); v.fillStyle = '#000'; v.fillRect(0, 0, w, h + 1); v.fillStyle = z; v.fillRect(0, h + 1, w, h); q.drawImage(r, 0, 0); return c; })();
      const vis = L.length, paso = max(.2, (d - 1.7) / max(1, vis - 1)), tt = max(0, t - 1), j = min(vis - 1, floor(tt / paso)), rot = -(j + (j < vis - 1 ? E.io(seg(tt % paso, paso * .3, paso)) : 0)) * TAU / n + fin * 2.5;
      if (esc < .03) return; g.save(); g.translate(CX, y0); g.scale(esc, esc); g.rotate(-.045 * abre);
      const cs = Array.from({ length: n }, (_, i) => ({ i, a: i * TAU / n + rot })).sort((p, q) => cos(p.a) - cos(q.a));
      for (const { i, a } of cs) { const ca = cos(a), sa = sin(a), vista = i ? abre : 1; if (vista <= 0) continue; const im = cara(i), N = abs(sa) < .02 ? 1 : 26; g.globalAlpha = vista * (ca > 0 ? 1 : .22); for (let k = 0; k < N; k++) { const u0 = k / N - .5, u1 = (k + 1) / N - .5, X = u => R * sa * abre + u * w * ca, P = u => F / (F + R - (R * (abre * ca + 1 - abre) - u * w * sa)), p0 = P(u0), x0 = X(u0) * p0, x1 = X(u1) * P(u1), p = (p0 + P(u1)) / 2; g.drawImage(im, (u0 + .5) * im.width, 0, im.width / N, im.height, min(x0, x1), -h / 2 * p, abs(x1 - x0) + .7, h * 1.32 * p); } if (ca > 0 && abs(sa) > .1 && abre > .3) { /* sombra lateral */ const X = u => (R * sa + u * w * ca) * F / (F + R - (R * ca - u * w * sa)), p = F / (F + R - R * ca); g.globalAlpha = abre * .5 * abs(sa); rr(g, X(-.5), -h / 2 * p, X(.5) - X(-.5), h * p, 30 * U, noche); } }
      g.restore();
    },
    inundacion(g, t, d, s) {
      aura(g, s.t0 + t, .25); const f = K.col(s.fondo, C.claro), k = sobre(f), D = hypot(W, H) / 2, a = tw(t, .3, .55, E.in), b = tw(t, .42, .55, E.in), ex = seg(t, 0, .3); punto(g, CX, CY, 16 * U * (1 + ex * 1.4), 1.2); if (a > 0) circ(g, CX, CY, D * 1.05 * a, C.principal); if (b > 0) circ(g, CX, CY, D * 1.05 * b, f);
      const n = B.marca.nombre, px = min(200 * U, 200 * U * W * .6 / medir(g, n, 200 * U, 700)), wn = medir(g, n, px, 700), sz = px * .8, x = CX - (wn + sz * 1.3) / 2, y = CY - (s.lema || s.cta ? (K.VERT ? 170 : 60) * U : 0), t0 = .88, v = contra(f, C.principal) > 2.2 ? C.principal : k, z = tw(t, t0, .5, E.spring);
      if (z > 0) { simbolo(g, x + sz / 2, y, sz * z, v); [...n].forEach((c, i) => { const q = tw(t, t0 + .05 + i * .045, .55); if (q > 0) txt(g, c, x + sz * 1.3 + medir(g, n.slice(0, i), px, 700) + (1 - q) * px * .5, y, px, { al: 'left', c: k, w: 700, a: q }); }); } pie(g, t - 1.45, y + 175 * U, s, f);
    },
  };
});
