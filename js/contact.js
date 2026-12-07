'use strict';
/**
 * contact.js — Validación del formulario de contacto del lado del cliente.
 *
 * - Valida nombre, correo y mensaje al salir de cada campo y al enviar.
 * - Muestra el error junto al campo (aria-invalid + aria-describedby).
 * - Envía con fetch a FormSubmit (sin servidor propio). Si el servicio no
 *   responde, ofrece abrir el correo del visitante con el mensaje ya escrito.
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const fields = {
    nombre: {
      el: form.elements.nombre,
      check: (v) => {
        if (!v) return 'Escribe tu nombre.';
        if (v.length < 2) return 'El nombre debe tener al menos 2 letras.';
        if (!/^[\p{L}\s'.-]+$/u.test(v)) return 'Usa sólo letras en el nombre.';
        return '';
      },
    },
    email: {
      el: form.elements.email,
      check: (v) => {
        if (!v) return 'Escribe tu correo para poder responderte.';
        if (!EMAIL_RE.test(v)) return 'Revisa el correo: debe verse como nombre@dominio.com.';
        return '';
      },
    },
    mensaje: {
      el: form.elements.mensaje,
      check: (v) => {
        if (!v) return 'Escribe tu mensaje.';
        if (v.length < 20) return `El mensaje es muy corto: faltan ${20 - v.length} caracteres.`;
        return '';
      },
    },
  };

  const showError = (f, msg) => {
    const errEl = document.getElementById(f.el.getAttribute('aria-describedby').split(' ')[0]);
    errEl.textContent = msg;
    f.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const validate = (f) => {
    const msg = f.check(f.el.value.trim());
    showError(f, msg);
    return !msg;
  };

  Object.values(fields).forEach((f) => {
    f.el.addEventListener('blur', () => { if (f.el.value) validate(f); });
    f.el.addEventListener('input', () => { if (f.el.getAttribute('aria-invalid') === 'true') validate(f); });
  });

  const counter = document.getElementById('c-mensaje');
  fields.mensaje.el.addEventListener('input', () => {
    counter.textContent = `${fields.mensaje.el.value.length} / 2000`;
  });

  const status = document.getElementById('form-status');
  const submit = form.querySelector('button[type="submit"]');
  const setStatus = (text, kind) => { status.textContent = text; status.className = `form-status ${kind || ''}`; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('');
    const results = Object.values(fields).map(validate);
    if (results.includes(false)) {
      const firstBad = Object.values(fields).find((f) => f.el.getAttribute('aria-invalid') === 'true');
      firstBad.el.focus();
      setStatus('Revisa los campos marcados.', 'error');
      return;
    }
    if (form.elements._honey.value) return; // bot

    submit.disabled = true;
    submit.textContent = 'Enviando…';
    try {
      const data = Object.fromEntries(new FormData(form));
      const res = await fetch('https://formsubmit.co/ajax/adrianperezds3@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      counter.textContent = '0 / 2000';
      Object.values(fields).forEach((f) => f.el.removeAttribute('aria-invalid'));
      setStatus('Mensaje enviado. Te respondo pronto a tu correo.', 'ok');
    } catch (err) {
      const d = new FormData(form);
      const body = encodeURIComponent(`${d.get('mensaje')}\n\n${d.get('nombre')} · ${d.get('email')}`);
      const subject = encodeURIComponent(`Portafolio: ${d.get('motivo')}`);
      status.className = 'form-status error';
      status.innerHTML = 'No se pudo enviar desde aquí. <a href="mailto:adrianperezds3@gmail.com?subject=' + subject + '&body=' + body + '">Abrir tu correo con el mensaje listo</a>.';
    } finally {
      submit.disabled = false;
      submit.textContent = 'Enviar mensaje';
    }
  });
});
