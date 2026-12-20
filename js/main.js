/* =====================================================================
   Mahesh Kola — Portfolio interactions (vanilla JS, no dependencies)
   ===================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  /* ---------------- Theme ---------------- */
  const themeMeta = $('meta[name="theme-color"]');
  const themeListeners = [];
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#f6f6f2' : '#07080c');
    themeListeners.forEach((fn) => fn(theme));
  }
  applyTheme(root.getAttribute('data-theme') || 'dark');
  $('.theme-toggle')?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try { localStorage.setItem('mk-theme', next); } catch (e) { /* private mode */ }
  });

  /* ---------------- Nav: scrolled state, progress, active link ---------------- */
  const nav = $('#nav');
  const progress = $('.scroll-progress span');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.nav__links a');
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  $$('main section[id]').forEach((s) => sectionObserver.observe(s));

  /* ---------------- Mobile menu ---------------- */
  const menuBtn = $('.menu-toggle');
  const menu = $('#mobile-menu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('#mobile-menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 960 && !menu.hidden) setMenu(false); });

  /* ---------------- Split hero title into letters ---------------- */
  $$('[data-split]').forEach((el, lineIndex) => {
    const text = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-hidden', 'true');
    const n = text.length;
    [...text].forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'ch';
      span.textContent = ch;
      span.style.setProperty('--i', i);
      span.style.setProperty('--n', n);
      span.style.setProperty('--base', 0.15 + lineIndex * 0.22 + 's');
      el.appendChild(span);
    });
  });

  /* ---------------- Reveal on scroll ---------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  $$('.reveal').forEach((el) => revealObserver.observe(el));

  /* ---------------- Count-up numbers ---------------- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const from = parseFloat(el.dataset.from || (el.dataset.prefix ? target * 0.8 : 0));
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const fmt = (v) => prefix + Math.round(v).toLocaleString('en-US') + suffix;
    if (reduceMotion) { el.textContent = fmt(target); return; }
    const dur = 1600;
    const t0 = performance.now();
    function frame(t) {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (target - from) * eased);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );
  $$('[data-count]').forEach((el) => countObserver.observe(el));

  /* ---------------- "currently →" rotator ---------------- */
  const rotator = $('.rotator');
  if (rotator) {
    let words = [];
    try { words = JSON.parse(rotator.dataset.words); } catch (e) { words = [rotator.textContent]; }
    let w = 0;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async function loop() {
      await sleep(2600);
      while (true) {
        if (document.hidden) { await sleep(800); continue; }
        if (reduceMotion) {
          w = (w + 1) % words.length;
          rotator.textContent = words[w];
          await sleep(3200);
          continue;
        }
        let text = rotator.textContent;
        while (text.length) { text = text.slice(0, -1); rotator.textContent = text; await sleep(18); }
        w = (w + 1) % words.length;
        const next = words[w];
        for (let i = 1; i <= next.length; i++) { rotator.textContent = next.slice(0, i); await sleep(38); }
        await sleep(2600);
      }
    })();
  }

  /* ---------------- OneForma query typing demo ---------------- */
  const query = $('.query');
  if (query) {
    const out = $('.query__text', query);
    const full = out.dataset.type;
    let started = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function run() {
      if (reduceMotion) { out.textContent = full; query.classList.add('done'); return; }
      while (true) {
        query.classList.remove('done');
        out.textContent = '';
        for (let i = 1; i <= full.length; i++) { out.textContent = full.slice(0, i); await sleep(34); }
        await sleep(250);
        query.classList.add('done');
        await sleep(4200);
      }
    }
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting && !started) { started = true; obs.disconnect(); run(); }
    }, { threshold: 0.4 }).observe(query);
  }

  /* ---------------- Cursor spotlight + card glow ---------------- */
  if (finePointer) {
    const spot = $('.spotlight');
    let sx = 0, sy = 0, queued = false;
    window.addEventListener('pointermove', (e) => {
      sx = e.clientX; sy = e.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          spot.style.setProperty('--sx', sx + 'px');
          spot.style.setProperty('--sy', sy + 'px');
          queued = false;
        });
      }
      const card = e.target.closest && e.target.closest('.hover-glow');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
      }
    }, { passive: true });

    /* Magnetic buttons */
    if (!reduceMotion) {
      $$('.magnetic').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.18;
          const y = (e.clientY - r.top - r.height / 2) * 0.28;
          el.style.transform = `translate(${x}px, ${y}px)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      });
    }
  }

  /* ---------------- Case study modal ---------------- */
  const modal = $('#case-modal');
  const modalBody = $('.modal__body', modal);
  let lastFocus = null;
  function openCase(id) {
    const card = $(`.case[data-case="${id}"]`);
    const tpl = card && $('template.case__detail', card);
    if (!tpl) return;
    lastFocus = document.activeElement;
    modalBody.replaceChildren(tpl.content.cloneNode(true));
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    $('.modal__panel', modal).scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }
  function closeCase() {
    if (modal.open) modal.close();
  }
  modal.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });
  $('.modal__close', modal).addEventListener('click', closeCase);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeCase(); });

  $$('.case').forEach((card) => {
    card.addEventListener('click', () => openCase(card.dataset.case));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCase(card.dataset.case); }
    });
  });
  $$('.link-case').forEach((btn) => btn.addEventListener('click', () => openCase(btn.dataset.case)));

  // Deep link: index.html#case-purview opens that case study directly
  if (location.hash.indexOf('#case-') === 0) {
    const id = location.hash.slice(6).replace(/[^a-z0-9-]/gi, '');
    const target = $(`.case[data-case="${id}"]`);
    if (target) {
      $('#work').scrollIntoView();
      setTimeout(() => openCase(id), 400);
    }
  }

  /* ---------------- Copy email ---------------- */
  const toast = $('.toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  $$('.copy-email').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = email; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) { /* ignore */ }
        ta.remove();
      }
      const label = $('span', btn);
      label.textContent = 'Copied';
      showToast('Email copied: ' + email);
      setTimeout(() => (label.textContent = 'Copy'), 2000);
    });
  });

  /* ---------------- Footer year ---------------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------- Hero neural field (canvas) ---------------- */
  const canvas = $('.hero__canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const hero = $('.hero');
    let w = 0, h = 0, dpr = 1;
    let nodes = [];
    let pulses = [];
    let colors = {};
    let running = false;
    let raf = 0;
    const LINK = 140;
    const mouse = { x: -9999, y: -9999 };

    function readColors() {
      const cs = getComputedStyle(root);
      colors = {
        node: cs.getPropertyValue('--canvas-node').trim(),
        link: cs.getPropertyValue('--canvas-link').trim(),
        accent: cs.getPropertyValue('--canvas-accent').trim(),
      };
    }
    function makeNode() {
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.3 + 0.6,
        p: Math.random() * Math.PI * 2,
      };
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(120, Math.max(34, (w * h) / 12500)));
      while (nodes.length < target) nodes.push(makeNode());
      nodes.length = target;
      nodes.forEach((n) => { if (n.x > w) n.x = Math.random() * w; if (n.y > h) n.y = Math.random() * h; });
      if (!running) draw(0);
    }
    function spawnPulse() {
      const a = (Math.random() * nodes.length) | 0;
      const na = nodes[a];
      const start = (Math.random() * nodes.length) | 0;
      for (let k = 0; k < nodes.length; k++) {
        const b = (start + k) % nodes.length;
        if (b === a) continue;
        const dx = nodes[b].x - na.x, dy = nodes[b].y - na.y;
        if (dx * dx + dy * dy < LINK * LINK * 0.8) {
          pulses.push({ a, b, t: 0, s: 0.012 + Math.random() * 0.014 });
          return;
        }
      }
    }
    function draw(time) {
      ctx.clearRect(0, 0, w, h);
      const animate = running && !reduceMotion;

      // move
      if (animate) {
        for (const n of nodes) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
          if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
          const dx = mouse.x - n.x, dy = mouse.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 200 * 200 && d2 > 1) {
            const d = Math.sqrt(d2);
            const f = (1 - d / 200) * 0.6;
            n.x += (dx / d) * f * 0.35;
            n.y += (dy / d) * f * 0.35;
          }
        }
      }

      // links
      ctx.lineWidth = 0.7;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          const d = Math.sqrt(d2);
          let alpha = (1 - d / LINK) * 0.28;
          const mx = (a.x + b.x) / 2 - mouse.x, my = (a.y + b.y) / 2 - mouse.y;
          const md2 = mx * mx + my * my;
          if (md2 < 220 * 220) {
            const boost = 1 - Math.sqrt(md2) / 220;
            ctx.strokeStyle = `rgba(${colors.accent},${(alpha + boost * 0.45).toFixed(3)})`;
          } else {
            ctx.strokeStyle = `rgba(${colors.link},${alpha.toFixed(3)})`;
          }
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // nodes
      for (const n of nodes) {
        const tw = 0.55 + 0.45 * Math.sin(n.p + time * 0.0015);
        ctx.fillStyle = `rgba(${colors.node},${(0.35 + tw * 0.5).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // signal pulses travelling along links
      if (animate) {
        if (pulses.length < 16 && Math.random() < 0.09) spawnPulse();
        pulses = pulses.filter((p) => {
          p.t += p.s;
          const a = nodes[p.a], b = nodes[p.b];
          if (!a || !b || p.t >= 1) return false;
          const x = a.x + (b.x - a.x) * p.t;
          const y = a.y + (b.y - a.y) * p.t;
          const fade = Math.sin(p.t * Math.PI);
          ctx.fillStyle = `rgba(${colors.accent},${(0.12 * fade).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(${colors.accent},${(0.95 * fade).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
          return true;
        });
      }

      if (running) raf = requestAnimationFrame(draw);
    }
    function start() {
      if (running || reduceMotion) return;
      running = true;
      raf = requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    readColors();
    resize();
    themeListeners.push(() => { readColors(); if (!running) draw(0); });

    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });

    if (finePointer) {
      window.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    }

    let heroVisible = true;
    new IntersectionObserver((entries) => {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible && !document.hidden) start(); else stop();
    }).observe(hero);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else if (heroVisible) start();
    });
  }
})();
