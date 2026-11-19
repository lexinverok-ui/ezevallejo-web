/* Eze Vallejo — interacciones del sitio */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'oficialdjeze@gmail.com';

  /* Año del pie */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* Encabezado sólido al hacer scroll */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Menú móvil */
  const toggle = $('.menu-toggle');
  const menu = $('#menu-movil');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  /* Sección activa en el menú */
  const navLinks = $$('.nav a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* Biografía completa */
  const bioBtn = $('[data-bio-toggle]');
  const bioMore = $('#bio-completa');
  bioBtn.addEventListener('click', () => {
    const open = bioMore.hidden;
    bioMore.hidden = !open;
    bioBtn.setAttribute('aria-expanded', String(open));
    bioBtn.textContent = open ? 'Mostrar menos' : 'Leer la biografía completa';
    if (!open) $('#bio').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* Video en loop: se carga y reproduce solo cuando está a la vista */
  const liveVideos = $$('.live video');
  const liveSection = $('#en-vivo');
  if (reduceMotion) {
    const main = $('.live-video');
    main.controls = true;
    main.preload = 'metadata';
  } else if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(en => {
        liveVideos.forEach(v => {
          if (en.isIntersecting) {
            if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
            const p = v.play(); if (p && p.catch) p.catch(() => {});
          } else {
            v.pause();
          }
        });
      });
    }, { rootMargin: '200px 0px' });
    vio.observe(liveSection);
  }

  /* Parallax suave de la banda */
  const bandImg = $('.band-media img');
  const band = $('.band');
  if (bandImg && !reduceMotion) {
    let ticking = false;
    const update = () => {
      const r = band.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom > 0 && r.top < vh) {
        const progress = (vh - r.top) / (vh + r.height); // 0 → 1
        bandImg.style.transform = `translate3d(0, ${(-progress * 18).toFixed(2)}%, 0)`;
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* Aviso breve */
  const toast = $('.toast');
  let toastTimer;
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  /* Copiar email */
  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch {}
        ta.remove();
      }
      const label = btn.querySelector('span');
      label.textContent = 'Email copiado';
      showToast('Email copiado: ' + text);
      setTimeout(() => { label.textContent = 'Copiar email'; }, 2400);
    });
  });

  /* Formulario de contratación → email prearmado */
  const form = $('#form-contratacion');
  const errorBox = $('.form-error', form);
  const fechaInput = $('#f-fecha');
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  fechaInput.min = today.toISOString().slice(0, 10);

  $$('input, select, textarea', form).forEach(el => {
    el.addEventListener('input', () => el.removeAttribute('aria-invalid'));
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalid = $$('input, select, textarea', form).filter(el => !el.checkValidity());
    invalid.forEach(el => el.setAttribute('aria-invalid', 'true'));
    if (invalid.length) {
      const first = invalid[0];
      const label = form.querySelector(`label[for="${first.id}"]`);
      errorBox.textContent = `Revisá el campo «${label ? label.textContent.replace(/\(opcional\)/, '').trim() : 'requerido'}».`;
      errorBox.hidden = false;
      first.focus();
      return;
    }
    errorBox.hidden = true;

    const d = Object.fromEntries(new FormData(form));
    const fecha = d.fecha ? d.fecha.split('-').reverse().join('/') : '';
    const subject = `Contratación: ${d.tipo} · ${fecha} · ${d.lugar}`;
    const body = [
      'Hola Eze, quiero consultar disponibilidad para un evento.',
      '',
      `Tipo de evento: ${d.tipo}`,
      `Fecha: ${fecha}`,
      `Ciudad y lugar: ${d.lugar}`,
      `Cantidad de personas: ${d.personas || 'Sin definir'}`,
      '',
      `Nombre: ${d.nombre}`,
      `Teléfono / WhatsApp: ${d.telefono}`,
      `Email: ${d.email}`,
      '',
      d.mensaje ? `Detalles: ${d.mensaje}` : '',
      '',
      'Enviado desde ezevallejo.com'
    ].join('\n');

    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast('Abriendo tu correo con la consulta lista para enviar');
  });

  /* Visor de fotos */
  const dlg = $('.lightbox');
  const dlgImg = $('img', dlg);
  const items = $$('[data-lightbox]');
  let current = 0;
  const show = i => {
    current = (i + items.length) % items.length;
    const a = items[current];
    dlgImg.src = a.getAttribute('href');
    dlgImg.alt = $('img', a).alt;
  };
  if (typeof dlg.showModal === 'function') {
    items.forEach((a, i) => a.addEventListener('click', e => {
      e.preventDefault();
      show(i);
      dlg.showModal();
    }));
    $('.lb-close', dlg).addEventListener('click', () => dlg.close());
    $('.lb-prev', dlg).addEventListener('click', () => show(current - 1));
    $('.lb-next', dlg).addEventListener('click', () => show(current + 1));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }
})();
