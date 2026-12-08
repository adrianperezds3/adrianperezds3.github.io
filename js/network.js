'use strict';
/**
 * network.js — Topología interactiva del hero.
 *
 * Dibuja mis proyectos (nodos grandes) conectados con las tecnologías que usan
 * (nodos pequeños), al estilo del modo simulación de Cisco Packet Tracer:
 * "paquetes" viajan por los enlaces. Al pasar el cursor sobre un nodo se
 * resaltan sus enlaces; al tocar un proyecto se abre su sección.
 *
 * - Coordenadas lógicas fijas (560 × 460); el canvas escala con CSS.
 * - Nitidez en pantallas de alta densidad (devicePixelRatio).
 * - Respeta prefers-reduced-motion: sin paquetes animados.
 * - Se pausa cuando el hero no está en pantalla o la pestaña está oculta.
 */
(() => {
  const canvas = document.getElementById('network');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  // Dos distribuciones: horizontal (escritorio) y vertical (teléfono).
  const LAYOUTS = { wide: { w: 560, h: 460 }, narrow: { w: 360, h: 520 } };
  let W = 560, H = 460;

  // x, y = escritorio · nx, ny = teléfono
  const NODES = [
    { id: 'toeichub', label: 'TOEICHub', x: 170, y: 140, nx: 100, ny: 115, project: true },
    { id: 'privacy-guard', label: 'Privacy Guard', x: 440, y: 150, nx: 262, ny: 118, project: true },
    { id: 'tanks', label: 'TANKS!', x: 385, y: 330, nx: 250, ny: 282, project: true },
    { id: 'asistencia', label: 'Asistencia facial', x: 150, y: 405, nx: 98, ny: 412, project: true },
    { id: 'videojuego', label: 'Run & Gun 2D', x: 400, y: 425, nx: 250, ny: 486, project: true },

    { id: 'php', label: 'PHP', x: 62, y: 62, nx: 48, ny: 40 },
    { id: 'mysql', label: 'MySQL', x: 282, y: 52, nx: 172, ny: 40 },
    { id: 'js', label: 'JavaScript', x: 300, y: 228, nx: 185, ny: 198 },
    { id: 'chrome', label: 'Chrome APIs', x: 488, y: 62, nx: 296, ny: 40 },
    { id: 'ws', label: 'WebSocket', x: 500, y: 255, nx: 300, ny: 352 },
    { id: 'python', label: 'Python', x: 255, y: 330, nx: 232, ny: 412 },
    { id: 'opencv', label: 'OpenCV', x: 58, y: 300, nx: 52, ny: 330 },
    { id: 'nfc', label: 'NFC · ESP32', x: 72, y: 222, nx: 64, ny: 228 },
  ];
  NODES.forEach((n) => { n.wx = n.x; n.wy = n.y; });
  const EDGES = [
    ['toeichub', 'php'], ['toeichub', 'mysql'], ['toeichub', 'js'],
    ['privacy-guard', 'js'], ['privacy-guard', 'chrome'],
    ['tanks', 'js'], ['tanks', 'ws'],
    ['asistencia', 'python'], ['asistencia', 'opencv'], ['asistencia', 'nfc'],
    ['videojuego', 'python'],
  ];

  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const edges = EDGES.map(([a, b]) => ({ a: byId[a], b: byId[b] }));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let colors = {};
  let hover = null;
  let running = false;
  let visible = true;
  let last = 0;
  const packets = [];

  function readColors() {
    const s = getComputedStyle(document.documentElement);
    const v = (name) => s.getPropertyValue(name).trim();
    colors = {
      line: v('--line'), text: v('--text'), muted: v('--muted'),
      surface: v('--surface-2'), signal: v('--signal'), primary: v('--primary'), bg: v('--surface'),
    };
  }

  function resize() {
    const narrow = (canvas.parentElement.clientWidth || W) < 520;
    const L = narrow ? LAYOUTS.narrow : LAYOUTS.wide;
    W = L.w; H = L.h;
    canvas.style.aspectRatio = `${W} / ${H}`;
    NODES.forEach((n) => { n.x = narrow ? n.nx : n.wx; n.y = narrow ? n.ny : n.wy; });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Medidas de cada nodo (pastilla con texto).
  function measure(n) {
    ctx.font = n.project ? '700 15px "Space Grotesk", sans-serif' : '400 19px "VT323", monospace';
    const tw = ctx.measureText(n.label).width;
    n.w = tw + (n.project ? 30 : 20);
    n.h = n.project ? 36 : 26;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const touches = (e, n) => e.a === n || e.b === n;

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Enlaces
    for (const e of edges) {
      const lit = hover && touches(e, hover);
      ctx.beginPath();
      ctx.moveTo(e.a.x, e.a.y);
      ctx.lineTo(e.b.x, e.b.y);
      ctx.strokeStyle = lit ? colors.signal : colors.line;
      ctx.lineWidth = lit ? 2 : 1.5;
      ctx.globalAlpha = hover && !lit ? 0.45 : 1;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Paquetes
    for (const p of packets) {
      const x = p.from.x + (p.to.x - p.from.x) * p.t;
      const y = p.from.y + (p.to.y - p.from.y) * p.t;
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = colors.signal;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Nodos
    for (const n of NODES) {
      const dim = hover && hover !== n && !edges.some((e) => touches(e, hover) && touches(e, n));
      ctx.globalAlpha = dim ? 0.5 : 1;
      const x = n.x - n.w / 2, y = n.y - n.h / 2;
      roundRect(x, y, n.w, n.h, n.project ? 2 : 0);
      ctx.fillStyle = n.project ? colors.surface : colors.bg;
      ctx.fill();
      ctx.lineWidth = n === hover ? 2 : 1.25;
      ctx.strokeStyle = n === hover ? colors.signal : n.project ? colors.primary : colors.line;
      ctx.shadowColor = n.project ? colors.primary : 'transparent';
      ctx.shadowBlur = n.project ? (n === hover ? 18 : 8) : 0;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = n.project ? '700 15px "Space Grotesk", sans-serif' : '400 19px "VT323", monospace';
      ctx.fillStyle = n.project ? colors.text : colors.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label, n.x, n.y + 1);
    }
    ctx.globalAlpha = 1;
  }

  function spawnPacket() {
    const pool = hover ? edges.filter((e) => touches(e, hover)) : edges;
    const e = pool[Math.floor(Math.random() * pool.length)];
    const forward = Math.random() < 0.5;
    packets.push({ from: forward ? e.a : e.b, to: forward ? e.b : e.a, t: 0, speed: 0.45 + Math.random() * 0.35 });
  }

  let spawnTimer = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    spawnTimer -= dt;
    if (spawnTimer <= 0 && packets.length < 7) {
      spawnPacket();
      spawnTimer = hover ? 0.18 : 0.45;
    }
    for (let i = packets.length - 1; i >= 0; i--) {
      packets[i].t += packets[i].speed * dt;
      if (packets[i].t >= 1) packets.splice(i, 1);
    }
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion.matches || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }

  // Interacción
  function nodeAt(evt) {
    const r = canvas.getBoundingClientRect();
    const x = ((evt.clientX - r.left) / r.width) * W;
    const y = ((evt.clientY - r.top) / r.height) * H;
    return NODES.find((n) => Math.abs(x - n.x) <= n.w / 2 + 4 && Math.abs(y - n.y) <= n.h / 2 + 4) || null;
  }
  canvas.addEventListener('pointermove', (evt) => {
    const n = nodeAt(evt);
    if (n !== hover) {
      hover = n;
      canvas.style.cursor = n && n.project ? 'pointer' : 'default';
      if (!running) draw();
    }
  });
  canvas.addEventListener('pointerleave', () => { hover = null; if (!running) draw(); });
  canvas.addEventListener('click', (evt) => {
    const n = nodeAt(evt);
    if (!n || !n.project) return;
    const target = document.getElementById(n.id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    const heading = target.querySelector('h3');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  });

  // Ciclo de vida
  function init() {
    readColors();
    resize();
    NODES.forEach(measure);
    draw();
    start();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  document.addEventListener('themechange', () => { readColors(); draw(); });
  reduceMotion.addEventListener && reduceMotion.addEventListener('change', () => { stop(); packets.length = 0; draw(); start(); });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { packets.length = 0; resize(); draw(); }, 120);
  });

  // Esperar las fuentes para medir bien las etiquetas
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(init);
})();
