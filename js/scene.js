'use strict';
/**
 * scene.js — Escena synthwave en 3D para el hero, dibujada en <canvas>:
 * cielo con estrellas, sol retro con franjas, montañas de alambre y un
 * piso de rejilla en perspectiva que avanza hacia la cámara.
 * El mouse inclina la cámara (paralaje). Con prefers-reduced-motion se
 * dibuja un solo cuadro estático. Se pausa cuando el hero no está visible.
 */
(function () {
  const canvas = document.getElementById('scene');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1, horizon = 0, sunX = 0, sunR = 0;
  let t = 0, running = false, visible = true, raf = 0;
  let camX = 0, camTX = 0, camY = 0, camTY = 0;
  let stars = [], mountains = [], skyGrad = null;

  // Números pseudoaleatorios repetibles: la escena luce igual en cada visita
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function build() {
    seed = 7;
    stars = Array.from({ length: 140 }, () => ({
      x: rnd(), y: rnd() * 0.95, r: rnd() * 1.3 + 0.3, p: rnd() * Math.PI * 2,
    }));
    // Perfil de montañas: dos cordilleras a los lados, valle al centro
    mountains = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const edge = Math.pow(Math.abs(u - 0.5) * 2, 1.6);
      mountains.push(edge * (0.55 + rnd() * 0.45));
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const wide = W >= 900;
    horizon = H * (wide ? 0.6 : 0.64);
    sunR = Math.min(wide ? W * 0.17 : W * 0.38, H * 0.3);
    sunX = wide ? W * 0.72 : W * 0.5;
    if (!running) draw();
  }

  function sky() {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, '#0d0221');
    g.addColorStop(0.55, '#2a0a4a');
    g.addColorStop(1, '#6b1460');
    skyGrad = g;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, horizon + 1);

    for (const s of stars) {
      const tw = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * 0.04 + s.p);
      ctx.globalAlpha = tw * (1 - s.y * 0.7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(s.x * W - camX * 6, s.y * horizon * 0.9, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }

  function sun() {
    const cx = sunX - camX * 14;
    const cy = horizon - sunR * 0.42 + camY * 6;
    // Resplandor
    const glow = ctx.createRadialGradient(cx, cy, sunR * 0.6, cx, cy, sunR * 2.1);
    glow.addColorStop(0, 'rgba(255, 42, 109, 0.45)');
    glow.addColorStop(1, 'rgba(255, 42, 109, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - sunR * 2.2, cy - sunR * 2.2, sunR * 4.4, sunR * 4.4);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, sunR, 0, Math.PI * 2);
    ctx.clip();
    const g = ctx.createLinearGradient(0, cy - sunR, 0, cy + sunR);
    g.addColorStop(0, '#f9c80e');
    g.addColorStop(0.5, '#ff6c11');
    g.addColorStop(1, '#ff2a6d');
    ctx.fillStyle = g;
    ctx.fillRect(cx - sunR, cy - sunR, sunR * 2, sunR * 2);
    // Franjas horizontales que se abren hacia abajo (persiana retro)
    const shift = reduce ? 0 : (t * 0.25) % 14;
    for (let k = 0; k < 9; k++) {
      const y = cy - sunR * 0.05 + k * 14 + shift - 14;
      const h = 1.5 + k * 1.2;
      ctx.fillStyle = skyGrad;
      ctx.fillRect(cx - sunR, y, sunR * 2, h);
    }
    ctx.restore();
  }

  function ridge() {
    const base = horizon + 1;
    const amp = Math.min(H * 0.22, 190);
    const off = -camX * 26;
    ctx.beginPath();
    ctx.moveTo(-40 + off, base);
    mountains.forEach((m, i) => {
      ctx.lineTo(-40 + off + (i / (mountains.length - 1)) * (W + 80), base - m * amp);
    });
    ctx.lineTo(W + 40 + off, base);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, base - amp, 0, base);
    g.addColorStop(0, '#1b0638');
    g.addColorStop(1, '#0d0221');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(5, 217, 232, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.shadowColor = '#05d9e8';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Aristas internas tipo malla
    ctx.strokeStyle = 'rgba(5, 217, 232, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    mountains.forEach((m, i) => {
      if (i % 2 || m < 0.12) return;
      const x = -40 + off + (i / (mountains.length - 1)) * (W + 80);
      ctx.moveTo(x, base - m * amp);
      ctx.lineTo(x + (i < mountains.length / 2 ? 30 : -30), base);
    });
    ctx.stroke();
  }

  function floor() {
    const top = horizon;
    const g = ctx.createLinearGradient(0, top, 0, H);
    g.addColorStop(0, '#1a0536');
    g.addColorStop(1, '#0d0221');
    ctx.fillStyle = g;
    ctx.fillRect(0, top, W, H - top);

    const vx = W / 2 - camX * 40; // punto de fuga
    const depth = H - top;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, top, W, depth);
    ctx.clip();
    ctx.shadowColor = '#ff2a6d';
    ctx.shadowBlur = 10;

    // Líneas que convergen en el punto de fuga
    const lines = 26;
    for (let i = -lines; i <= lines; i++) {
      const xb = vx + i * (W / 9);
      ctx.strokeStyle = 'rgba(255, 42, 109, 0.75)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(vx + i * 6, top);
      ctx.lineTo(xb, H + 2);
      ctx.stroke();
    }

    // Líneas horizontales con perspectiva que avanzan
    const speed = reduce ? 0 : (t * 0.012) % 1;
    for (let k = 0; k < 22; k++) {
      const z = (k + 1 - speed) / 22;          // 0 (lejos) → 1 (cerca)
      const y = top + Math.pow(z, 2.6) * depth;
      ctx.strokeStyle = `rgba(255, 42, 109, ${0.25 + z * 0.65})`;
      ctx.lineWidth = 0.6 + z * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // Neblina sobre el horizonte
    const haze = ctx.createLinearGradient(0, top - 30, 0, top + 40);
    haze.addColorStop(0, 'rgba(255, 42, 109, 0)');
    haze.addColorStop(0.5, 'rgba(255, 42, 109, 0.35)');
    haze.addColorStop(1, 'rgba(255, 42, 109, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, top - 30, W, 70);
  }

  function draw() {
    camX += (camTX - camX) * 0.06;
    camY += (camTY - camY) * 0.06;
    ctx.clearRect(0, 0, W, H);
    sky();
    sun();
    ridge();
    floor();
  }

  function loop() {
    if (!running) return;
    t += 1;
    draw();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduce || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(loop);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  build();
  resize();
  window.addEventListener('resize', resize);

  if (!reduce) {
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      camTX = (e.clientX / window.innerWidth - 0.5) * 2;
      camTY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
})();
