/* CL Expertise Technique — interactions
   Sobriété : retour immédiat à l'appui, mouvements interruptibles,
   respect de « réduire les animations ». */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Menu : l'île s'étend (morph clip-path depuis la position de l'île) ---------- */
  const menu = $('#island-menu');
  const island = $('#island');
  const openBtn = $('.menu-btn');
  if (menu && openBtn && island) {
    const closeBtn = $('.close', menu);
    const syncShape = () => {
      const m = menu.getBoundingClientRect(), r = island.getBoundingClientRect();
      menu.style.setProperty('--il', Math.max(0, r.left - m.left) + 'px');
      menu.style.setProperty('--ir', Math.max(0, m.right - r.right) + 'px');
    };
    const setOpen = (open) => {
      if (open) syncShape();
      menu.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
      openBtn.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      if (open) closeBtn.focus({ preventScroll: true }); else openBtn.focus({ preventScroll: true });
    };
    syncShape();
    window.addEventListener('resize', syncShape);
    openBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false); });
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setOpen(false)));
  }

  /* ---------- Tableau d'îles : vivant seulement quand il est visible ---------- */
  const board = $('.board');
  if (board) {
    const timer = $('[data-timer]', board);
    let secs = 21, tick = null;
    const start = () => {
      board.classList.add('live');
      if (timer && !tick && !reduceMotion) tick = setInterval(() => {
        secs++; timer.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
      }, 1000);
    };
    const stop = () => { if (!reduceMotion) board.classList.remove('live'); clearInterval(tick); tick = null; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.15 }).observe(board);
    } else start();
    if (reduceMotion) board.classList.add('live');
  }

  /* ---------- Apparitions ---------- */
  const reveals = $$('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('in'));

  /* ---------- Effets liés au défilement (un seul rAF) ---------- */
  const figure = $('.home-figure');
  const scrollText = $('.scrolltext');
  const words = scrollText ? $$('.w', scrollText) : [];
  if (!reduceMotion && (figure || words.length)) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      if (figure) {
        const r = figure.getBoundingClientRect();
        const p = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1);
        figure.style.setProperty('--s', (0.94 + 0.06 * p).toFixed(4));
      }
      if (words.length) {
        const r = scrollText.getBoundingClientRect();
        const start = vh * 0.85, end = vh * 0.25;
        const p = Math.min(Math.max((start - r.top) / (start - end + r.height * 0.6), 0), 1);
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('on', i < n));
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  } else words.forEach((w) => w.classList.add('on'));

  /* ---------- Catalogue : filtre segmenté + recherche ---------- */
  const seg = $('.segmented');
  const grid = $('#catalogue');
  if (seg && grid) {
    const thumb = $('.thumb', seg);
    const buttons = $$('button', seg);
    const cards = $$('.mission', grid);
    const input = $('#mission-search');
    const empty = $('#catalogue-empty');
    const count = $('#catalogue-count');
    let filter = 'all';
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

    const moveThumb = (btn, instant) => {
      if (instant) thumb.style.transition = 'none';
      thumb.style.width = btn.offsetWidth + 'px';
      thumb.style.transform = `translateX(${btn.offsetLeft}px)`;
      if (instant) { thumb.offsetWidth; thumb.style.transition = ''; }
    };
    const apply = () => {
      const q = input ? norm(input.value.trim()) : '';
      let visible = 0;
      cards.forEach((c) => {
        const ok = (filter === 'all' || c.dataset.category === filter) && (!q || norm(c.textContent).includes(q));
        c.hidden = !ok;
        if (ok) visible++;
      });
      if (empty) empty.hidden = visible !== 0;
      if (count) count.textContent = visible === 1 ? '1 prestation' : `${visible} prestations`;
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      filter = b.dataset.filter;
      seg.className = seg.className.replace(/\bacc-\w+/g, '').trim() + ' acc-' + (b.dataset.acc || 'teal');
      moveThumb(b);
      b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
      apply();
    }));
    input?.addEventListener('input', apply);
    const init = () => moveThumb(buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || buttons[0], true);
    init();
    window.addEventListener('resize', init);
    document.fonts?.ready.then(init);
    // Filtre depuis l'URL : prestations.html?categorie=securite
    const fromUrl = new URLSearchParams(location.search).get('categorie');
    const target = buttons.find((b) => b.dataset.filter === fromUrl);
    if (target) target.click();
  }

  /* ---------- Fiche mission (feuille) ---------- */
  const sheet = $('#mission-sheet');
  const data = window.CL_CATALOGUE || [];
  if (sheet && data.length) {
    const pad = (n) => String(n).padStart(2, '0');
    let lastFocus = null;
    const open = (id, push = true) => {
      const m = data.find((x) => x.id === Number(id));
      if (!m) return;
      const accs = { decision: 'blue', maintenance: 'orange', contrats: 'yellow', securite: 'red', patrimoine: 'green' };
      sheet.className = 'sheet acc-' + (accs[m.category] || 'blue');
      $('.cat', sheet).textContent = `Prestation ${pad(m.id)} · ${m.label}`;
      $('h2', sheet).textContent = m.title;
      $('.desc', sheet).textContent = m.description;
      $('[data-f="format"]', sheet).textContent = m.format;
      $('[data-f="deliverable"]', sheet).textContent = m.deliverable;
      $('[data-f="contact"]', sheet).href = `contact.html?mission=${m.id}`;
      lastFocus = document.activeElement;
      sheet.style.removeProperty('--drag');
      if (!sheet.open) sheet.showModal();
      if (push && location.hash !== `#mission-${m.id}`) history.replaceState(null, '', `#mission-${m.id}`);
    };
    const close = () => {
      if (!sheet.open) return;
      sheet.close();
    };
    sheet.addEventListener('close', () => {
      if (location.hash.startsWith('#mission-')) history.replaceState(null, '', location.pathname + location.search);
      lastFocus?.focus?.({ preventScroll: true });
    });
    $('.close', sheet).addEventListener('click', close);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
    $$('[data-mission]').forEach((el) => el.addEventListener('click', () => open(el.dataset.mission)));
    const fromHash = () => { const m = location.hash.match(/^#mission-(\d+)$/); if (m) open(m[1], false); };
    fromHash();
    window.addEventListener('hashchange', fromHash);

    /* Glisser pour fermer (mobile) : suivi 1:1 + projection de l'élan */
    const grabber = $('.sheet-grabber', sheet);
    if (grabber) {
      let startY = 0, lastY = 0, lastT = 0, vel = 0, dragging = false;
      grabber.addEventListener('pointerdown', (e) => {
        dragging = true; startY = lastY = e.clientY; lastT = performance.now(); vel = 0;
        grabber.setPointerCapture(e.pointerId);
        sheet.classList.add('dragging');
      });
      grabber.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const now = performance.now();
        const dy = e.clientY - startY;
        vel = ((e.clientY - lastY) / Math.max(now - lastT, 1)) * 1000; // px/s
        lastY = e.clientY; lastT = now;
        // Au-dessus : résistance élastique ; en dessous : suivi 1:1
        const y = dy < 0 ? -(Math.abs(dy) * 60) / (60 + Math.abs(dy)) : dy;
        sheet.style.setProperty('--drag', y + 'px');
      });
      const end = () => {
        if (!dragging) return;
        dragging = false;
        sheet.classList.remove('dragging');
        const current = parseFloat(getComputedStyle(sheet).getPropertyValue('--drag')) || 0;
        const d = 0.998;
        const projected = current + (vel / 1000) * d / (1 - d);
        if (projected > sheet.offsetHeight * 0.45) {
          sheet.style.setProperty('--drag', sheet.offsetHeight + 'px');
          setTimeout(close, 260);
        } else sheet.style.setProperty('--drag', '0px');
      };
      grabber.addEventListener('pointerup', end);
      grabber.addEventListener('pointercancel', end);
    }
  }

  /* ---------- Contact : prépare un e-mail ---------- */
  const form = $('#contact-form');
  if (form) {
    const params = new URLSearchParams(location.search);
    const subjectSel = $('#f-besoin', form);
    const msg = $('#f-message', form);
    const sujet = params.get('sujet');
    if (sujet && subjectSel) { const opt = $$('option', subjectSel).find((o) => o.dataset.slug === sujet); if (opt) subjectSel.value = opt.value; }
    const missionId = Number(params.get('mission'));
    const mission = (window.CL_CATALOGUE || []).find((m) => m.id === missionId);
    if (mission && msg && !msg.value) {
      msg.value = `Je souhaite en savoir plus sur la prestation « ${mission.title} ».\n\nContexte : `;
      msg.dispatchEvent(new Event('input'));
    }
    const format = params.get('format');
    if (format && msg && !msg.value) msg.value = `Format envisagé : ${format}.\n\nContexte : `;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const v = (id) => ($('#' + id, form)?.value || '').trim();
      const lines = [`Nom : ${v('f-nom')}`];
      if (v('f-societe')) lines.push(`Société : ${v('f-societe')}`);
      if (v('f-tel')) lines.push(`Téléphone : ${v('f-tel')}`);
      lines.push(`Besoin : ${v('f-besoin')}`);
      if (v('f-site')) lines.push(`Établissement : ${v('f-site')}`);
      lines.push('', v('f-message'));
      const subject = `Demande d’expertise — ${v('f-besoin')}${v('f-societe') ? ' — ' + v('f-societe') : ''}`;
      const href = `mailto:cl.expertise.technique@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
      window.location.href = href;
      const status = $('.form-status', form);
      if (status) status.textContent = 'Votre messagerie s’ouvre avec le message prêt. Il ne reste qu’à l’envoyer.';
    });
  }

  /* ---------- Année du pied de page ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
