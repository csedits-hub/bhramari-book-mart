/* ==========================================================
   Bhramari Book Mart — shared app logic
   Nav · footer · WhatsApp button · cart (localStorage) · drawer
   book cards · 3D tilt · GSAP + ScrollTrigger reveals
   ========================================================== */
(function () {
  'use strict';
  const S = BBM.STORE;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  BBM.REDUCED = REDUCED;

  /* Delivery rules: owner-editable. Local preview falls back to browser storage; online mode loads shared settings from Supabase. */
  const SHIP_KEY = 'bbm_shipping_settings_v1';
  let savedShip = {}; try { savedShip = JSON.parse(localStorage.getItem(SHIP_KEY) || '{}'); } catch (_) {}
  BBM.SHIP = { flat: Math.max(0, Number(savedShip.flat ?? 50)), freeAbove: Math.max(0, Number(savedShip.freeAbove ?? 499)) };

  // Balanced customer navigation: preserve Checkout and familiar category pages.
  // All 12 detailed categories remain available in the catalogue filters.
  const PAGES = [
    ['index.html', 'Home'],
    ['catalog.html', 'All Books'],
    ['novels-bhajana.html', 'Novels & Bhajana'],
    ['reference-guides.html', 'Reference & Guides'],
    ['kids-crafts.html', 'Kids & Crafts'],
    ['wellness-culinary.html', 'Wellness & Culinary'],
    ['checkout.html', 'Checkout'],
    ['about-contact.html', 'About & Contact'],
    ['refund.html', 'Refund']
  ];

  /* ---------- Icons ---------- */
  const ICON = {
    cart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6"/></svg>',
    menu: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    wa: '<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.4A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.2 15l-.3-.18-3.1.82.83-3.02-.2-.31A8.1 8.1 0 0 1 12.04 3.8zM8.6 7.5c-.2 0-.5.07-.75.35-.26.28-1 1-1 2.4s1.03 2.8 1.17 3c.15.2 2 3.2 4.9 4.35 2.4.95 2.9.76 3.4.7.52-.05 1.7-.7 1.93-1.38.24-.68.24-1.26.17-1.38-.07-.12-.26-.2-.55-.33-.28-.15-1.7-.84-1.96-.93-.27-.1-.46-.15-.65.14-.2.28-.75.93-.92 1.12-.17.2-.34.22-.62.08-.3-.14-1.2-.45-2.3-1.42-.85-.76-1.42-1.7-1.6-1.98-.16-.3 0-.45.13-.6.13-.13.3-.34.43-.5.14-.17.2-.3.3-.48.1-.2.05-.37-.02-.52-.07-.14-.65-1.58-.9-2.16-.24-.56-.48-.5-.65-.5z"/></svg>',
    phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    mail: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
    pin: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
    truck: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/></svg>',
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    lang: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>'
  };
  BBM.ICON = ICON;

  /* ---------- Cart ---------- */
  const KEY = 'bbm_cart_v1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(items) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} window.dispatchEvent(new CustomEvent('bbm:cart')); }
  BBM.cart = {
    items() { return load().filter(i => BBM.byId(i.id)); },
    count() { return this.items().reduce((n, i) => n + i.qty, 0); },
    subtotal() { return this.items().reduce((s, i) => s + BBM.byId(i.id).price * i.qty, 0); },
    shipping() { const s = this.subtotal(); return s === 0 || s >= BBM.SHIP.freeAbove ? 0 : BBM.SHIP.flat; },
    total() { return this.subtotal() + this.shipping(); },
    add(id, qty) {
      const b = BBM.byId(id); if (!b || !b.stock) return;
      const items = load(); const f = items.find(i => i.id === id);
      if (f) f.qty += qty || 1; else items.push({ id, qty: qty || 1 });
      save(items); toast('Added “' + b.title + '” to cart');
    },
    setQty(id, qty) {
      let items = load();
      items = qty <= 0 ? items.filter(i => i.id !== id) : items.map(i => i.id === id ? { id, qty } : i);
      save(items);
    },
    remove(id) { save(load().filter(i => i.id !== id)); },
    clear() { save([]); }
  };

  /* ---------- Cover generation (pure CSS/SVG, never broken) ---------- */
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  const PATTERNS = [
    '<circle cx="50" cy="50" r="45" fill="none" stroke="#fff" stroke-width="4"/><circle cx="50" cy="50" r="28" fill="none" stroke="#fff" stroke-width="4"/><circle cx="50" cy="50" r="10" fill="#fff"/>',
    '<path d="M50 5 95 50 50 95 5 50z" fill="none" stroke="#fff" stroke-width="5"/><path d="M50 25 75 50 50 75 25 50z" fill="#fff"/>',
    '<path d="M10 80 50 15 90 80z" fill="none" stroke="#fff" stroke-width="5"/><path d="M30 80 50 45 70 80z" fill="#fff"/>',
    '<path d="M10 30h80M10 50h80M10 70h80" stroke="#fff" stroke-width="6"/>'
  ];
  BBM.colors = function (b) {
    const c = BBM.CATEGORIES[b.cat]; const h = hash(b.id) % 40 - 20;
    return [shade(c.c1, h), shade(c.c2, -h)];
  };
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, v + amt));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  BBM.coverHTML = function (b) {
    if (b.image) return '<div class="cover uploaded-cover"><img src="' + esc(b.image) + '" alt="Cover of ' + esc(b.title) + '" loading="lazy"></div>';
    const [c1, c2] = BBM.colors(b);
    const p = PATTERNS[hash(b.id) % PATTERNS.length];
    const image = (BBM.CATEGORIES[b.cat] && BBM.CATEGORIES[b.cat].image) || 'assets/covers/novels.svg';
    return '<div class="cover-artboard"><img class="cover-scene" src="' + image + '" alt="Illustrated ' + esc(BBM.CATEGORIES[b.cat].short) + ' book cover artwork" loading="lazy">' +
      '<div class="cover" role="img" aria-label="Cover of ' + esc(b.title) + '" style="background:linear-gradient(150deg,' + c1 + ',' + c2 + ')">' +
      '<svg class="pattern" viewBox="0 0 100 100" aria-hidden="true">' + p + '</svg>' +
      '<div class="cover-top">' + esc(BBM.CATEGORIES[b.cat].short) + '</div>' +
      '<div><div class="cover-title">' + esc(b.title) + '</div><div class="cover-orn"></div><div class="cover-author">' + esc(b.author) + '</div></div></div></div>';
  };
  BBM.miniStyle = b => { const [c1, c2] = BBM.colors(b); return 'background:linear-gradient(150deg,' + c1 + ',' + c2 + ')'; };
  function esc(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
  BBM.esc = esc;

  /* ---------- Book card ---------- */
  BBM.cardHTML = function (b) {
    const meta = [b.age, b.exam, b.kind].filter(Boolean)[0];
    return '<article class="book-card" data-reveal="scale" data-id="' + b.id + '"><div class="book-card-inner">' +
      '<div class="cover-wrap" role="button" tabindex="0" aria-label="Quick view: ' + esc(b.title) + '">' + BBM.coverHTML(b) + '</div>' +
      '<div class="book-meta"><h3>' + esc(b.title) + '</h3><div class="book-author">' + esc(b.author) + '</div>' +
      '<div class="badges"><span class="badge">' + b.lang + '</span>' + (meta ? '<span class="badge">' + esc(meta) + '</span>' : '') +
      (b.stock ? '<span class="badge in">In stock</span>' : '<span class="badge out">Out of stock</span>') + '</div>' +
      '<div class="price-row"><span class="price">' + BBM.inr(b.price) + '</span>' + (b.mrp > b.price ? '<span class="mrp">' + BBM.inr(b.mrp) + '</span>' : '') + '</div>' +
      '<div class="card-actions"><button class="btn btn-primary btn-sm" data-add="' + b.id + '"' + (b.stock ? '' : ' disabled') + '>' + (b.stock ? 'Add to cart' : 'Unavailable') + '</button></div>' +
      '</div></div></article>';
  };
  BBM.renderGrid = function (el, books, emptyMsg) {
    if (!el) return;
    el.innerHTML = books.length ? books.map(BBM.cardHTML).join('') : '<div class="empty" style="grid-column:1/-1">' + (emptyMsg || 'No books match your filters.') + '</div>';
    BBM.afterRender(el);
  };
  BBM.afterRender = function (scope) { initTilt(scope); BBM.reveal(scope); };

  /* ---------- 3D tilt (transform only) ---------- */
  function initTilt(scope) {
    if (REDUCED || window.matchMedia('(pointer: coarse)').matches) return;
    (scope || document).querySelectorAll('.book-card-inner').forEach(el => {
      if (el._tilt) return; el._tilt = true;
      let raf = null;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { el.style.transform = 'translateY(-8px) rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 12).toFixed(2) + 'deg)'; });
      });
      el.addEventListener('mouseleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
    });
  }

  /* ==========================================================
     MOTION: scroll choreography · magnetic buttons · opening curtain
     ========================================================== */
  const HTML_EL = document.documentElement;
  if (!window.gsap) HTML_EL.classList.add('no-gsap');
  else if (!REDUCED) HTML_EL.classList.add('js-anim');
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* Auto-tag every editorial block so each section reveals on scroll
     (runs immediately, before first paint, so nothing flashes). */
  const AUTO_REVEAL = '.page-hero .container > *, .section-head, .cat-tile, .feature, .review, .panel, .card-box, .contact-card, .split > *';
  document.querySelectorAll(AUTO_REVEAL).forEach(e => {
    if (e.hasAttribute('data-reveal') || e.closest('.hero, .drawer, .modal, .footer')) return;
    e.setAttribute('data-reveal', '');
  });

  /* Staggered, scroll-triggered reveals.  data-reveal="scale" | "fade" | (default: rise) */
  BBM.reveal = function (scope) {
    const root = scope || document;
    const els = [...root.querySelectorAll('[data-reveal]:not([data-revealed])')];
    if (!els.length) return;
    els.forEach(e => e.setAttribute('data-revealed', '1'));
    if (!window.gsap || !window.ScrollTrigger || REDUCED) { els.forEach(e => e.classList.add('is-in', 'is-done')); return; }
    els.forEach(e => {
      const kind = e.getAttribute('data-reveal');
      gsap.set(e, { opacity: 0, y: kind === 'fade' ? 0 : 46, scale: kind === 'scale' ? .94 : 1 });
    });
    ScrollTrigger.batch(els, {
      start: 'top 92%', once: true, interval: .12, batchMax: 6,
      onEnter: batch => {
        batch.forEach(e => e.classList.add('is-in'));
        gsap.to(batch, {
          opacity: 1, y: 0, scale: 1, duration: 1.05, ease: 'power3.out', stagger: .09, overwrite: 'auto',
          clearProps: 'transform,opacity',
          onComplete: () => batch.forEach(e => e.classList.add('is-done'))
        });
      }
    });
  };

  /* Magnetic buttons: the button leans toward the cursor and springs back */
  (function magnet() {
    if (!window.gsap || REDUCED || window.matchMedia('(pointer: coarse)').matches) return;
    let cur = null;
    const release = b => gsap.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.45)', overwrite: 'auto', clearProps: 'transform' });
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const b = e.target.closest && e.target.closest('.btn:not([disabled]), .cart-btn');
      if (cur && cur !== b) { release(cur); cur = null; }
      if (!b) return;
      const r = b.getBoundingClientRect();
      if (r.width > 320) return;
      cur = b;
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .45, ease: 'power3.out', overwrite: 'auto' });
    }, { passive: true });
    window.addEventListener('blur', () => { if (cur) { release(cur); cur = null; } });
  })();

  /* Wrap every word of an element in a masked span (keeps <em> etc.) */
  function splitWords(el) {
    el.setAttribute('aria-label', el.textContent.trim());
    const frag = document.createDocumentFragment();
    (function walk(node, parent) {
      node.childNodes.forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { parent.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'), i = document.createElement('span');
            w.className = 'w'; i.textContent = t; w.appendChild(i); parent.appendChild(w);
          });
        } else if (n.nodeType === 1) {
          const c = n.cloneNode(false); parent.appendChild(c); walk(n, c);
        }
      });
    })(el, frag);
    el.innerHTML = ''; el.appendChild(frag);
    return [...el.querySelectorAll('.w > span')];
  }

  /* Opening curtain (index.html only): emblem draws itself, title reveals,
     curtain lifts, then headline, copy and the 3D book stage enter. */
  BBM.intro = function () {
    const curtain = document.getElementById('curtain');
    if (!curtain) return;
    const finish = () => {
      HTML_EL.classList.remove('has-curtain', 'curtain-lock');
      curtain.remove();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    if (!HTML_EL.classList.contains('has-curtain') || !window.gsap) { finish(); return; }

    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

    /* 1. Prepare the emblem */
    $$('.emblem .draw', curtain).forEach(p => {
      const L = p.getTotalLength ? p.getTotalLength() : 220;
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    });
    const pages = $$('.emblem .pg', curtain);
    gsap.set(pages, { svgOrigin: '80 57', scaleX: 0 });
    gsap.set($('.emblem .gem', curtain), { svgOrigin: '80 10', scale: 0, opacity: 0 });

    /* 2. Prepare the typography */
    const titleEl = $('.curtain-title', curtain);
    titleEl.innerHTML = [...titleEl.textContent.trim()].map(c => '<span class="ch">' + (c === ' ' ? '&nbsp;' : c) + '</span>').join('');
    const chars = $$('.ch', titleEl);
    gsap.set(chars, { yPercent: 115 });
    const sub = $('.curtain-sub', curtain);
    gsap.set(sub, { opacity: 0, y: 14 });

    /* 3. Prepare the hero (hidden by CSS until now) */
    const nav = $('.nav'), h1 = $('.hero h1'), stage = $('.hero .book-stage');
    const words = h1 ? splitWords(h1) : [];
    const copy = $$('.hero [data-hero]').filter(e => e !== stage);
    gsap.set(words, { yPercent: 120 });
    gsap.set(copy, { opacity: 0, y: 34 });
    gsap.set(nav, { opacity: 0, y: -22 });
    if (stage) gsap.set(stage, { opacity: 0, y: 90, scale: .92, rotationY: -18, rotationX: 7, transformPerspective: 1400, transformOrigin: '50% 60%' });

    /* 4. Timeline */
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
    tl.to($$('.emblem .draw', curtain), { strokeDashoffset: 0, duration: 1.3, stagger: .07, ease: 'power2.inOut' }, .25)
      .to(pages, { scaleX: 1, duration: 1, ease: 'power3.inOut' }, .95)
      .to($('.emblem .gem', curtain), { scale: 1, opacity: 1, duration: .7, ease: 'back.out(2)' }, 1.7)
      .to(chars, { yPercent: 0, duration: 1, stagger: .035, ease: 'power4.out' }, 1.35)
      .to(sub, { opacity: 1, y: 0, duration: .9 }, 2.25)
      .addLabel('lift', '+=.55')
      .to($('.curtain-inner', curtain), { y: -36, opacity: 0, duration: .7, ease: 'power2.in' }, 'lift-=.1')
      .to(curtain, { yPercent: -100, duration: 1.3, ease: 'expo.inOut' }, 'lift')
      .add(() => HTML_EL.classList.remove('curtain-lock'), 'lift+=1.2')
      /* hero entrance overlaps the lift */
      .to(nav, { opacity: 1, y: 0, duration: .9, clearProps: 'transform' }, 'lift+=.6')
      .to(copy.filter(e => e.classList.contains('eyebrow')), { opacity: 1, y: 0, duration: .9, clearProps: 'transform' }, 'lift+=.6')
      .to(words, { yPercent: 0, duration: 1.2, stagger: .075, ease: 'power4.out' }, 'lift+=.7')
      .to(copy.filter(e => !e.classList.contains('eyebrow')), { opacity: 1, y: 0, duration: 1, stagger: .14, clearProps: 'transform' }, 'lift+=1.15');
    if (stage) tl.to(stage, { opacity: 1, y: 0, scale: 1, rotationY: 0, rotationX: 0, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, 'lift+=.85');

    /* Skip (button or Esc) and failsafe */
    const speedUp = () => tl.timeScale(4);
    $('.curtain-skip', curtain).addEventListener('click', speedUp);
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && tl.progress() < 1) speedUp(); });
    gsap.delayedCall(11, () => { if (tl.progress() < 1) { tl.progress(1); finish(); } });
  };

  /* ---------- Toast ---------- */
  let toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  BBM.toast = toast;

  /* ---------- Shell: nav, footer, drawer, WhatsApp ---------- */
  function currentPage() { const p = location.pathname.split('/').pop(); return p || 'index.html'; }
  function buildShell() {
    const cur = currentPage();
    const nav = document.getElementById('site-nav');
    if (nav) nav.outerHTML =
      '<a class="skip" href="#main">Skip to content</a><header class="nav"><div class="container">' +
      '<a class="brand brand-full-logo-link" href="index.html" aria-label="Bhramari Book Mart home"><img class="brand-full-logo" src="assets/bhramari-logo.png" alt="Bhramari Books"></a>' +
      '<ul class="nav-links" id="navLinks">' + PAGES.map(p => '<li><a href="' + p[0] + '"' + (p[0] === cur ? ' class="active" aria-current="page"' : '') + '>' + p[1] + '</a></li>').join('') + '</ul>' +
      '<div class="nav-right"><button class="cart-btn" id="openCart" aria-label="Open cart">' + ICON.cart + '<span>Cart</span><span class="cart-badge" id="cartBadge">0</span></button>' +
      '<button class="burger" id="burger" aria-label="Menu" aria-expanded="false">' + ICON.menu + '</button></div></div></header>';

    const foot = document.getElementById('site-footer');
    if (foot) foot.outerHTML =
      '<footer class="footer"><div class="container"><div class="footer-grid">' +
      '<div class="footer-brand"><a class="footer-full-brand" href="index.html"><img class="footer-full-logo" src="assets/bhramari-logo.png" alt="Bhramari Books logo"></a><p>An independent bookstore for Kannada and English readers, students and families.</p></div>' +
      '<div><h4>Shop</h4><a href="catalog.html">All Books</a><a href="catalog.html#categories">Shop by Category</a><a href="catalog.html?cat=novels">Novels (English &amp; Kannada)</a><a href="catalog.html?cat=bhajana">Bhajana &amp; Devotional</a><a href="catalog.html?cat=dictionaries">Dictionaries</a><a href="catalog.html?cat=exams">Competitive Exam Guides</a><a href="catalog.html?cat=colouring">Children’s &amp; Colouring Books</a><a href="catalog.html?cat=crafts">Craft Books</a><a href="catalog.html?cat=herbal">Herbal Medicine</a><a href="catalog.html?cat=food">Cooking &amp; Food</a><a href="catalog.html?cat=biographies">Biographies &amp; Inspirational</a><a href="catalog.html?cat=history">History &amp; Military</a><a href="catalog.html?cat=epics">Epics, Mythology &amp; Scriptures</a><a href="catalog.html?cat=other">Other Books</a></div>' +
      '<div><h4>Help</h4><a href="checkout.html">Cart &amp; Checkout</a><a href="about-contact.html">About the Store</a><a href="about-contact.html#bulk">Bulk / School Orders</a><a href="privacy-policy.html">Privacy &amp; Data Protection</a><a href="store-policies.html">Terms &amp; Store Policies</a><a href="refund.html">Request a Refund</a></div>' +
      '<div><h4>Visit &amp; Contact</h4><p>' + S.address + '</p><a href="tel:+918296352905">' + S.phone + '</a><a href="mailto:' + S.email + '">' + S.email + '</a><a href="' + S.whatsapp + '" target="_blank" rel="noopener">WhatsApp us</a></div>' +
      '</div><small>© ' + new Date().getFullYear() + ' Bhramari Book Mart. All rights reserved.</small></div></footer>';

    document.body.insertAdjacentHTML('beforeend',
      '<div class="overlay" id="overlay"></div>' +
      '<aside class="drawer" id="drawer" aria-label="Quick cart" aria-hidden="true"><div class="drawer-head"><h3>Your cart</h3><button class="icon-btn" id="closeCart" aria-label="Close cart">' + ICON.close + '</button></div>' +
      '<div class="drawer-body" id="drawerBody"></div><div class="drawer-foot" id="drawerFoot"></div></aside>' +
      '<div class="modal" id="modal" role="dialog" aria-modal="true" aria-label="Book details"><div class="modal-bg" data-close></div><div class="modal-card" id="modalCard"></div></div>' +
      '<a class="wa-fab" href="https://wa.me/918296352905?text=' + encodeURIComponent('Hello Bhramari Book Mart, I would like to order books.') + '" target="_blank" rel="noopener" aria-label="Order on WhatsApp">' + ICON.wa + '</a>');
  }

  function renderBadge() {
    const n = BBM.cart.count();
    document.querySelectorAll('#cartBadge').forEach(b => b.textContent = n);
  }
  function lineHTML(i) {
    const b = BBM.byId(i.id);
    const cover = b.image
      ? '<img class="cart-book-image" src="' + esc(b.image) + '" alt="Cover of ' + esc(b.title) + '" loading="lazy">'
      : '';
    return '<div class="line-item"><div class="mini cart-book-thumb" style="' + BBM.miniStyle(b) + '">' + cover + '</div><div><h4>' + esc(b.title) + '</h4><small>' + BBM.inr(b.price) + ' each</small><br>' +
      '<div class="qty"><button data-dec="' + b.id + '" aria-label="Decrease">−</button><span>' + i.qty + '</span><button data-inc="' + b.id + '" aria-label="Increase">+</button></div></div>' +
      '<div style="text-align:right"><strong>' + BBM.inr(b.price * i.qty) + '</strong><br><button class="rm" data-rm="' + b.id + '">Remove</button></div></div>';
  }
  BBM.lineHTML = lineHTML;
  function renderDrawer() {
    const body = document.getElementById('drawerBody'), foot = document.getElementById('drawerFoot');
    if (!body) return;
    const items = BBM.cart.items();
    if (!items.length) {
      body.innerHTML = '<div class="empty">Your cart is empty.<br><br><a class="btn btn-ghost btn-sm" href="catalog.html">Browse books</a></div>';
      foot.innerHTML = ''; return;
    }
    body.innerHTML = items.map(lineHTML).join('');
    const ship = BBM.cart.shipping();
    foot.innerHTML = '<div class="total-row"><span>Subtotal</span><span>' + BBM.inr(BBM.cart.subtotal()) + '</span></div>' +
     '<div class="total-row"><span>Delivery</span><span>' + (ship ? BBM.inr(ship) : 'Calculated at checkout') + '</span></div>' +
      '<div class="total-row big"><span>Total</span><span>' + BBM.inr(BBM.cart.total()) + '</span></div>' +
      '<a class="btn btn-primary btn-block" href="checkout.html">Checkout</a>';
  }
  function openDrawer(open) {
    document.getElementById('drawer').classList.toggle('open', open);
    document.getElementById('overlay').classList.toggle('open', open);
    document.getElementById('drawer').setAttribute('aria-hidden', String(!open));
    if (open) renderDrawer();
  }
  BBM.openDrawer = openDrawer;

  /* ---------- Quick view modal ---------- */
  function openModal(id) {
    const b = BBM.byId(id); if (!b) return;
    document.getElementById('modalCard').innerHTML =
      '<button class="icon-btn close" data-close aria-label="Close">' + ICON.close + '</button>' +
      '<div>' + BBM.coverHTML(b) + '</div><div><span class="eyebrow">' + esc(BBM.CATEGORIES[b.cat].label) + '</span><h2 style="font-size:1.8rem">' + esc(b.title) + '</h2>' +
      '<p class="book-author">by ' + esc(b.author) + '</p><div class="badges"><span class="badge">' + b.lang + '</span>' + (b.stock ? '<span class="badge in">In stock</span>' : '<span class="badge out">Out of stock</span>') + '</div>' +
      '<p>' + esc(b.desc) + '</p><div class="price-row"><span class="price" style="font-size:1.5rem">' + BBM.inr(b.price) + '</span>' + (b.mrp > b.price ? '<span class="mrp">' + BBM.inr(b.mrp) + '</span>' : '') + '</div>' +
      '<div class="card-actions"><button class="btn btn-primary" data-add="' + b.id + '"' + (b.stock ? '' : ' disabled') + '>Add to cart</button>' +
      '<a class="btn btn-green" target="_blank" rel="noopener" href="https://wa.me/918296352905?text=' + encodeURIComponent('Hello, I am interested in: ' + b.title + ' (' + BBM.inr(b.price) + ')') + '">Ask on WhatsApp</a></div></div>';
    document.getElementById('modal').classList.add('open');
  }

  /* ---------- Global events ---------- */
  function bindEvents() {
    document.addEventListener('click', e => {
      // Open Quick View when a customer clicks the book card, except interactive controls.
      const bookCard = e.target.closest('.book-card');
      if (bookCard && !e.target.closest('button,a,input,select,textarea')) {
        openModal(bookCard.dataset.id);
        return;
      }
      const t = e.target.closest('button,a,[data-close]'); if (!t) return;
      if (t.dataset.add) BBM.cart.add(t.dataset.add);
      else if (t.dataset.view) openModal(t.dataset.view);
      else if (t.dataset.inc) { const i = BBM.cart.items().find(x => x.id === t.dataset.inc); BBM.cart.setQty(t.dataset.inc, i.qty + 1); }
      else if (t.dataset.dec) { const i = BBM.cart.items().find(x => x.id === t.dataset.dec); BBM.cart.setQty(t.dataset.dec, i.qty - 1); }
      else if (t.dataset.rm) BBM.cart.remove(t.dataset.rm);
      else if (t.id === 'openCart') openDrawer(true);
      else if (t.id === 'closeCart') openDrawer(false);
      else if (t.id === 'burger') { const l = document.getElementById('navLinks'); const o = l.classList.toggle('open'); t.setAttribute('aria-expanded', String(o)); }
      else if (t.hasAttribute('data-close')) document.getElementById('modal').classList.remove('open');
    });
    document.getElementById('overlay').addEventListener('click', () => openDrawer(false));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { openDrawer(false); document.getElementById('modal').classList.remove('open'); }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.cover-wrap[role="button"]')) {
        e.preventDefault();
        const card = e.target.closest('.book-card');
        if (card) openModal(card.dataset.id);
      }
    });
    window.addEventListener('bbm:cart', () => { renderBadge(); renderDrawer(); });
    window.addEventListener('storage', e => { if (e.key === KEY) { renderBadge(); renderDrawer(); } });
  }

  /* ---------- Reusable chip-filtered grid ----------
     BBM.mountFilterable({ grid:'#id', count:'#id', books:[...],
        bars:[{ el:'#id', key:'lang', label:'Language' }] }) */
  BBM.mountFilterable = function (cfg) {
    const grid = document.querySelector(cfg.grid), count = cfg.count && document.querySelector(cfg.count);
    const state = {};
    // The owner dashboard exposes Age group and Activity / book type. Support older
    // catalogue records that used `kind`, so either field can drive the same filters.
    const valueFor = (book, key) => {
      if (key === 'activity' || key === 'kind' || key === 'type') return String(book.activity || book.kind || book.type || '').trim();
      if (key === 'age' || key === 'ageGroup') return String(book.age || book.ageGroup || '').trim();
      if (key === 'lang' || key === 'language') return String(book.lang || book.language || '').trim();
      return String(book[key] || '').trim();
    };
    (cfg.bars || []).forEach((bar, index) => {
      const el = document.querySelector(bar.el); if (!el) return;
      const stateKey = bar.key || ('filter' + index);
      const vals = [...new Set(cfg.books.map(b => valueFor(b, bar.key)).filter(Boolean))].sort((a,b) => a.localeCompare(b));
      state[stateKey] = 'All';
      // Only show a filter when there are real values to choose from. This avoids
      // repeated, meaningless “All” chips when optional fields are blank.
      if (!vals.length) {
        el.hidden = true;
        const label = el.previousElementSibling;
        if (label && label.tagName === 'P') label.hidden = true;
        return;
      }
      el.hidden = false;
      const label = el.previousElementSibling;
      if (label && label.tagName === 'P') label.hidden = false;
      el.innerHTML = ['All'].concat(vals).map(v => '<button type="button" class="chip' + (v === 'All' ? ' on' : '') + '" data-v="' + esc(v) + '">' + esc(v) + '</button>').join('');
      el.addEventListener('click', e => {
        const c = e.target.closest('.chip'); if (!c || !el.contains(c)) return;
        el.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c));
        state[stateKey] = c.dataset.v; draw();
      });
    });
    function draw() {
      const bars = cfg.bars || [];
      const list = cfg.books.filter(b => bars.every((bar, i) => {
        const stateKey = bar.key || ('filter' + i);
        return state[stateKey] === 'All' || valueFor(b, bar.key) === state[stateKey];
      }));
      BBM.renderGrid(grid, list, 'No books match this filter yet.');
      if (count) count.textContent = list.length + (list.length === 1 ? ' book' : ' books');
    }
    draw();
    return { state, draw };
  };

  document.addEventListener('DOMContentLoaded', async () => {
    if (BBM.cloudReady) { try { await BBM.cloudReady; } catch (_) {} }
    buildShell(); bindEvents(); renderBadge(); renderDrawer();
    BBM.intro();
    BBM.reveal(document);
    window.dispatchEvent(new CustomEvent('bbm:ready'));
  });
})();
