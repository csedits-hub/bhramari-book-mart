/* ==========================================================
   Bhramari Book Mart — interactive 3D hardcover book (Three.js)
   Mouse / touch tilt · scroll rotation · cover theme switcher
   ========================================================== */
(function () {
  'use strict';
  const canvas = document.getElementById('book3d');
  const fallback = document.getElementById('bookFallback');
  if (!canvas) return;

  const showFallback = () => { canvas.style.display = 'none'; if (fallback) fallback.style.display = 'grid'; };
  if (!window.THREE) { showFallback(); return; }

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THEMES = [
    { name: 'Terracotta', c1: '#9a3412', c2: '#ea580c', trim: '#f5d9a8' },
    { name: 'Emerald',    c1: '#14532d', c2: '#22a35a', trim: '#e8dcb0' },
    { name: 'Midnight',   c1: '#172554', c2: '#3b5bb5', trim: '#f1e2b3' },
    { name: 'Plum',       c1: '#581c87', c2: '#a855a8', trim: '#f4dcc0' }
  ];
  let themeIdx = 0;
  let lastAutoTheme = 0;
  let manualThemeUntil = 0;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { showFallback(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xfff1dc, 0.9); key.position.set(4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0xffb27a, 0.5, 30); rim.position.set(-5, -2, 4); scene.add(rim);

  /* ----- Textures ----- */
  function coverTexture(t) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 768;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 512, 768); grad.addColorStop(0, t.c1); grad.addColorStop(1, t.c2);
    g.fillStyle = grad; g.fillRect(0, 0, 512, 768);
    g.strokeStyle = t.trim; g.lineWidth = 3; g.globalAlpha = .85;
    g.strokeRect(34, 34, 444, 700); g.strokeRect(46, 46, 420, 676);
    g.globalAlpha = .14; g.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(256, 330, 40 + i * 34, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = t.trim; g.textAlign = 'center';
    g.font = '700 26px Georgia, serif'; g.fillText('B H R A M A R I', 256, 150);
    g.fillRect(206, 176, 100, 3);
    g.font = '700 78px Georgia, serif'; g.fillText('Book', 256, 340); g.fillText('Mart', 256, 424);
    g.font = 'italic 24px Georgia, serif'; g.fillText('Stories · Knowledge · Craft', 256, 520);
    g.font = '600 20px Arial, sans-serif'; g.fillText('BELTHANGADI', 256, 664);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; return tex;
  }
  function pagesTexture() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 512;
    const g = c.getContext('2d'); g.fillStyle = '#f6efe0'; g.fillRect(0, 0, 64, 512);
    g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1;
    for (let y = 0; y < 512; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y); g.stroke(); }
    return new THREE.CanvasTexture(c);
  }

  /* ----- Book geometry ----- */
  const W = 2.1, H = 3.1, D = 0.56, T = 0.07;
  const book = new THREE.Group();
  const coverMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .55, metalness: .05 });
  const clothMat = new THREE.MeshStandardMaterial({ color: THEMES[0].c1, roughness: .7 });
  const pagesMat = new THREE.MeshStandardMaterial({ map: pagesTexture(), roughness: .9 });
  const pageTop = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: .95 });

  const front = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [clothMat, clothMat, clothMat, clothMat, coverMat, clothMat]);
  front.position.z = D / 2 - T / 2;
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), clothMat);
  back.position.z = -D / 2 + T / 2;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(T * 1.4, H, D), clothMat);
  spine.position.x = -W / 2 + T * 0.7;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, H - 0.1, D - T * 2), [pagesMat, pageTop, pageTop, pageTop, pageTop, pageTop]);
  pages.position.x = 0.04;
  book.add(front, back, spine, pages);
  book.rotation.set(-0.12, -0.5, 0);
  scene.add(book);

  function applyTheme(i) {
    themeIdx = i; const t = THEMES[i];
    if (coverMat.map) coverMat.map.dispose();
    coverMat.map = coverTexture(t); coverMat.needsUpdate = true;
    clothMat.color.set(t.c1);
    document.querySelectorAll('.theme-dot').forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-pressed', String(k === i)); });
  }
  applyTheme(0);
  document.querySelectorAll('.theme-dot').forEach((d, k) => d.addEventListener('click', () => { applyTheme(k); manualThemeUntil = performance.now() + 9000; }));

  /* ----- Interaction ----- */
  const stage = canvas.parentElement;
  let tx = 0, ty = 0, cx = 0, cy = 0, scrollRot = 0, active = false, dragging = false, lastX = 0, lastY = 0, spin = 0;
  function setFromPointer(e) {
    const r = stage.getBoundingClientRect();
    ty = ((e.clientX - r.left) / r.width - .5) * 1.1;
    tx = ((e.clientY - r.top) / r.height - .5) * 0.7;
  }
  stage.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { setFromPointer(e); }
    else if (dragging) { spin += (e.clientX - lastX) * 0.012; tx += (e.clientY - lastY) * 0.004; lastX = e.clientX; lastY = e.clientY; }
  });
  stage.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('pointerup', () => { dragging = false; });
  stage.addEventListener('pointerleave', () => { if (!dragging) { tx = 0; ty = 0; } });
  window.addEventListener('scroll', () => { scrollRot = window.scrollY * 0.0035; }, { passive: true });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    camera.position.z = w / h < 0.9 ? 10.5 : 9;
  }
  resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);

  /* ----- Loop (paused when off-screen) ----- */
  const clock = new THREE.Clock();
  function frame() {
    if (!active) return;
    const t = clock.getElapsedTime();
    // Cycle the cover palette automatically so the hero feels like a living product display.
    // Colour buttons still work; a manual selection stays in place briefly before cycling resumes.
    if (!REDUCED && performance.now() > manualThemeUntil) {
      const autoTheme = Math.floor(t / 5.5) % THEMES.length;
      if (autoTheme !== lastAutoTheme) { lastAutoTheme = autoTheme; if (autoTheme !== themeIdx) applyTheme(autoTheme); }
    }
    cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
    const float = REDUCED ? 0 : Math.sin(t * 1.2) * 0.12;
    const idle = REDUCED ? 0 : Math.sin(t * 0.5) * 0.12;
    // Continuous, slow turntable animation makes the hardcover visibly move
    // even when the visitor is not interacting with the hero.
    const autoSpin = REDUCED ? 0 : t * 0.24;
    const gentleTilt = REDUCED ? 0 : Math.sin(t * 0.65) * 0.035;
    const breathingScale = REDUCED ? 1 : 1 + Math.sin(t * 0.9) * 0.012;
    book.position.y = float;
    book.rotation.x = -0.12 + cx + gentleTilt;
    book.rotation.y = -0.5 + cy + idle + autoSpin + scrollRot + spin;
    book.scale.setScalar(breathingScale);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  const start = () => { if (!active) { active = true; clock.start(); requestAnimationFrame(frame); } };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) start(); else active = false; })).observe(stage);
  } else start();
  renderer.render(scene, camera);
})();
