'use strict';
/**
 * main.js — Interacciones generales del portafolio:
 *  - Pantalla de arranque, efecto CRT e inclinación 3D de capturas.
 *  - Menú móvil y resaltado de la sección visible.
 *  - Encabezado con borde al desplazarse.
 */

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;

  /* ---------- Pantalla de arranque (una vez por sesión) ---------- */
  const boot = document.getElementById('boot');
  if (boot) {
    let seen = false;
    try { seen = sessionStorage.getItem('boot') === '1'; } catch (e) { /* sin almacenamiento */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (seen || reduce) {
      boot.hidden = true;
    } else {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        try { sessionStorage.setItem('boot', '1'); } catch (e) { /* sin almacenamiento */ }
        boot.classList.add('off');
        setTimeout(() => { boot.hidden = true; }, 460);
        window.removeEventListener('keydown', finish);
      };
      boot.addEventListener('click', finish);
      window.addEventListener('keydown', finish);
      setTimeout(finish, 2300);
    }
  }

  /* ---------- Efecto CRT (líneas de barrido) ---------- */
  const crtBtn = document.querySelector('.crt-toggle');
  const syncCrt = () => crtBtn.setAttribute('aria-pressed', String(!root.classList.contains('crt-off')));
  crtBtn.addEventListener('click', () => {
    const off = root.classList.toggle('crt-off');
    try { localStorage.setItem('crt', off ? 'off' : 'on'); } catch (e) { /* sin almacenamiento */ }
    syncCrt();
  });
  syncCrt();

  /* ---------- Inclinación 3D de las capturas con el mouse ---------- */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilting');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  const closeMenu = () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('.sr-only').textContent = 'Abrir menú';
  };
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Cerrar menú' : 'Abrir menú';
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Encabezado al desplazarse ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Sección visible en el menú ---------- */
  const links = Array.from(menu.querySelectorAll('a[href^="#"]'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + entry.target.id));
        links.forEach((a) => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- Modales de detalle de proyecto ---------- */
  let lastTrigger = null;
  document.querySelectorAll('[data-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dlg = document.getElementById(btn.dataset.modal);
      if (!dlg || typeof dlg.showModal !== 'function') return;
      lastTrigger = btn;
      dlg.showModal();
      document.body.classList.add('modal-open');
      dlg.querySelector('[data-close]').focus();
    });
  });
  document.querySelectorAll('dialog.modal').forEach((dlg) => {
    dlg.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));
    // Clic fuera del contenido (sobre el fondo) cierra el modal
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      if (lastTrigger) lastTrigger.focus();
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();
});
