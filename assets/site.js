(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap && !reduce) document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Défilement fluide (Lenis) relié à GSAP
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    }
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', ev => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = $(id); if (!el) return;
      ev.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' ? 0 : -60 });
    }));
  }

  // En-tête et barre de progression
  const top = $('.top'), bar = $('.progress i');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle('solid', y > 30);
    const dark = $$('.rotation,.services,.foot,.feat-dark').some(s => { const r = s.getBoundingClientRect(); return r.top <= 36 && r.bottom > 36; });
    top.classList.toggle('dark', dark);
    if (bar) bar.style.height = (h > 0 ? (y / h) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Titre découpé en mots

  // Texte qui se tape
  const type = $('.type');
  if (type && !reduce) {
    const txt = type.dataset.text; type.textContent = '';
    let i = 0; const tick = () => { type.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(tick, 45 + Math.random() * 40); };
    setTimeout(tick, 350);
  }

  // Points interactifs sur la porte
  funnel();

  // Compteurs
  const fmt = (n, dec, sep) => { const s = n.toFixed(dec); const [a, b] = s.split('.'); const g = a.replace(/\B(?=(\d{3})+(?!\d))/g, sep === ',' ? ',' : ' '); return b ? g + sep + b : g; };
  const counters = $$('.count').map(el => {
    const raw = el.dataset.to; const m = raw.match(/^([\d\s ,.]+)(.*)$/);
    if (!m) return null;
    let num = m[1].replace(/[\s ]/g, ''); const suffix = m[2];
    let sep = document.documentElement.lang === 'fr' ? ',' : '.';
    let value, dec = 0;
    if (/^\d{1,3}(,\d{3})+$/.test(num)) value = +num.replace(/,/g, '');
    else { const d = num.replace(',', '.'); value = +d; dec = (d.split('.')[1] || '').length; }
    if (isNaN(value)) return null;
    return { el, value, dec, suffix, sep, raw };
  }).filter(Boolean);
  const run = c => {
    if (reduce || !hasGsap) return;
    const o = { v: 0 };
    gsap.to(o, { v: c.value, duration: 1.6, ease: 'power3.out', onUpdate: () => { c.el.textContent = fmt(o.v, c.dec, c.sep) + c.suffix; }, onComplete: () => { c.el.textContent = c.raw; } });
  };

  // Transition : couverture logo + pile de couleurs (chargement et changement de langue)
  const root = document.documentElement;
  const store = (k, v) => { try { v === undefined ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} };
  let introDelay = 0;
  if (hasGsap && !reduce && root.classList.contains('intro')) {
    introDelay = 1.05;
    gsap.timeline({ onComplete: () => { root.classList.remove('intro'); gsap.set('.veil i,.veil b', { clearProps: 'all' }); } })
      .from('.veil b', { yPercent: 40, opacity: 0, duration: .45, ease: 'power3.out' })
      .to('.veil b', { yPercent: -30, opacity: 0, duration: .35, ease: 'power3.in' }, '+=.2')
      .to(['.veil .v3', '.veil .v2', '.veil .v1'], { yPercent: -101, duration: .75, ease: 'power4.inOut', stagger: .09 }, '-=.15');
  } else root.classList.remove('intro');
  store('hz', '1'); store('hzSwap');
  const lang = $('.lang');
  if (lang && hasGsap && !reduce) lang.addEventListener('click', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    ev.preventDefault(); store('hzSwap', '1');
    gsap.timeline({ onComplete: () => { location.href = lang.href; } })
      .fromTo(['.veil .v1', '.veil .v2', '.veil .v3'], { yPercent: 101 }, { yPercent: 0, duration: .6, ease: 'power4.inOut', stagger: .08 })
      .to('.veil b', { opacity: 1, duration: .25 }, '-=.15');
  });
  addEventListener('pageshow', e => { if (e.persisted) { gsap?.set?.('.veil i,.veil b', { clearProps: 'all' }); } });

  if (hasGsap && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: introDelay });
    tl.from('h1 .l>span', { yPercent: 110, duration: 1.1, stagger: .1 }, .35)
      .from('.hero-row>*', { y: 24, opacity: 0, duration: .9, stagger: .1 }, .7)
      .fromTo('.frame-in', { y: 80, opacity: 0, rotateX: 12 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.3, ease: 'expo.out' }, .6)
      .from('.frame .badge', { scale: 0, rotate: -120, duration: 1, ease: 'back.out(1.6)' }, 1.2)
      .from('.frame .hs', { scale: 0, duration: .5, stagger: .12, ease: 'back.out(2)' }, 1.4);

    $$('.rv').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } }));
    // Grands titres : révélation en diagonale
    $$('.big').forEach(el => gsap.fromTo(el, { clipPath: 'polygon(0% 0%, 0% 0%, -25% 100%, -25% 100%)' },
      { clipPath: 'polygon(0% 0%, 125% 0%, 100% 100%, -25% 100%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));
    // Images de projet : s'ouvrent depuis une petite boîte
    $$('.feat-media .m1').forEach(el => gsap.fromTo(el, { clipPath: 'inset(22% 30% 22% 30% round 14px)', scale: 1.06 },
      { clipPath: 'inset(0% 0% 0% 0% round 14px)', scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: .6 } }));
    // Images et cartes qui se plient selon la vitesse de défilement
    if (lenis) {
      const bend = $$('.feat-media img,.prod-img').map(el => gsap.quickTo(el, 'skewY', { duration: .5, ease: 'power3.out' }));
      lenis.on('scroll', ({ velocity }) => { const k = gsap.utils.clamp(-3.5, 3.5, velocity * -.12); bend.forEach(f => f(k)); });
    }
    $$('.feat-media .m2').forEach(el => gsap.fromTo(el, { yPercent: 18 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: el.closest('.feat'), start: 'top bottom', end: 'bottom top', scrub: true } }));
    counters.forEach(c => ScrollTrigger.create({ trigger: c.el, start: 'top 90%', once: true, onEnter: () => run(c) }));
    gsap.from('.foot-name', { xPercent: -8, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  // Bouton « audit gratuit » : présélectionne l'objet du formulaire
  $$('[data-topic]').forEach(a => a.addEventListener('click', () => { const s = $('#cf select[name=topic]'); if (s) s.selectedIndex = +a.dataset.topic; }));

  // Formulaire → Google Sheets (Apps Script)
  const form = $('#cf');
  if (form) {
    const opened = Date.now();
    const M = JSON.parse(form.dataset.msg);
    const status = $('.f-status', form), btn = $('button[type=submit]', form);
    const setErr = (input, msg) => {
      input.classList.toggle('bad', !!msg);
      let p = input.parentElement.querySelector('.err');
      if (msg && !p) { p = document.createElement('span'); p.className = 'err'; input.parentElement.appendChild(p); }
      if (p) p.textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const v = Object.fromEntries(new FormData(form));
      const checks = [
        ['name', !v.name?.trim() && M.req], ['company', !v.company?.trim() && M.req],
        ['email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v.email || '').trim()) && M.bad_email],
        ['message', (v.message || '').trim().length < 10 && M.short],
      ];
      let first = null;
      checks.forEach(([n, msg]) => { const i = form.elements[n]; setErr(i, msg); if (msg && !first) first = i; });
      const ck = form.elements.consent;
      if (!ck.checked) { status.textContent = M.need_consent; if (!first) first = ck; } else status.textContent = '';
      if (first) { first.focus(); return; }
      btn.disabled = true; btn.firstChild.textContent = M.sending;
      try {
        const res = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ name: v.name, company: v.company, email: v.email, phone: v.phone || '', topic: v.topic, message: v.message,
            consent: true, website: v.website || '', lang: form.dataset.lang, source: new URLSearchParams(location.search).get('utm_source') || 'portfolio',
            referrer: document.referrer, elapsedMs: Date.now() - opened }) });
        const out = await res.json();
        if (!out.ok) throw new Error(out.error);
        form.innerHTML = `<div class="f-done"><b>${M.ok_t}</b>${M.ok_b}</div>`;
      } catch {
        btn.disabled = false; btn.firstChild.textContent = M.submit;
        status.innerHTML = `${M.err} <a href="mailto:hechem.znetti2004@gmail.com">hechem.znetti2004@gmail.com</a>.`;
      }
    });
  }

  // L'entonnoir : des visiteurs tombent, se filtrent, ressortent en clients
  function funnel() {
    const cv = $('.funnel'); if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d'), hero = cv.closest('.hero');
    const outs = $$('.st b'), sts = $$('.st');
    const nf = new Intl.NumberFormat(document.documentElement.lang === 'fr' ? 'fr-FR' : 'en-US');
    const SIG = '#FFE500';
    let W = 0, H = 0, G = null, P = [], S = [], count = [0, 0, 0], shown = [-1, -1, -1], mouse = null, run = false, acc = 0, last = 0;
    const wide = () => innerWidth > 900;
    function geo() {
      const dpr = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect();
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      G = wide()
        ? { cx: W * .7, hw: Math.min(W * .15, 250), top: H * .26, mid: H * .5, low: H * .64, neck: H * .74, nw: 9, stem: H * .79, pile: H * .93 }
        : { cx: W * .5, hw: W * .36, top: H * .1, mid: H * .42, low: H * .58, neck: H * .7, nw: 7, stem: H * .76, pile: H * .97 };
      S.forEach(placeSq);
      if (wide()) [G.top, G.mid, G.neck].forEach((y, i) => { const s = sts[i]; if (!s) return; s.style.top = (y - 10) + 'px'; s.style.left = (G.cx + half(y) + 40) + 'px'; s.style.right = 'auto'; });
      else sts.forEach(s => { s.style.top = s.style.left = s.style.right = ''; });
    }
    const half = y => y <= G.top ? G.hw : y >= G.neck ? G.nw : G.hw + (G.nw - G.hw) * ((y - G.top) / (G.neck - G.top));
    function spawn(x) {
      const lead = Math.random() < .34, client = lead && Math.random() < .38;
      P.push({ x: x ?? G.cx + (Math.random() * 2 - 1) * G.hw * .92, y: -8 - Math.random() * 40, vx: (Math.random() - .5) * .4, vy: .6 + Math.random() * 1.2,
               lead, client, a: 1, die: false, seen: 0 });
    }
    function placeSq(q, i) {
      const n = i ?? S.indexOf(q), cols = wide() ? 16 : 12, sz = 7, gap = 3, row = Math.floor(n / cols), col = n % cols;
      q.tx = G.cx - (cols * (sz + gap)) / 2 + col * (sz + gap); q.ty = G.pile - (row + 1) * (sz + gap);
    }
    function step() {
      for (const p of P) {
        p.vy = Math.min(p.vy + .045, 3.2); p.x += p.vx; p.y += p.vy;
        if (mouse) { const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy); if (d < 70 && d > .1) { p.vx += dx / d * .5; p.vy += dy / d * .2; } }
        p.vx *= .96;
        if (p.die) { p.a -= .035; p.vx += Math.sign(p.x - G.cx || 1) * .06; continue; }
        if (p.y > G.top) {
          if (!p.seen) { p.seen = 1; count[0]++; }
          const h = half(p.y) - 2, off = p.x - G.cx;
          if (Math.abs(off) > h) { p.x = G.cx + Math.sign(off) * h; p.vx = -p.vx * .3 - Math.sign(off) * .25; p.vy *= .92; }
        }
        if (p.seen === 1 && p.y > G.mid) { p.seen = 2; if (p.lead) count[1]++; else p.die = true; }
        if (p.seen === 2 && p.y > G.low && !p.client) p.die = true;
        if (p.y > G.stem && !p.die) {
          p.a = 0; count[2]++;
          if (S.length >= (wide() ? 64 : 48)) S.splice(0, S.length);
          const q = { x: p.x, y: p.y }; S.push(q); placeSq(q, S.length - 1);
        }
      }
      P = P.filter(p => p.a > 0 && p.y < H + 20);
      for (const q of S) { q.x += (q.tx - q.x) * .14; q.y += (q.ty - q.y) * .14; }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const { cx, hw, top, neck, nw, stem } = G;
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.moveTo(cx - hw - 26, top); ctx.lineTo(cx - hw, top); ctx.lineTo(cx - nw, neck); ctx.lineTo(cx - nw, stem);
      ctx.moveTo(cx + hw + 26, top); ctx.lineTo(cx + hw, top); ctx.lineTo(cx + nw, neck); ctx.lineTo(cx + nw, stem); ctx.stroke();
      ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
      [G.mid, G.neck].forEach(y => { ctx.beginPath(); ctx.moveTo(cx - half(y), y); ctx.lineTo(wide() ? cx + half(y) + 34 : cx + half(y), y); ctx.stroke(); });
      if (wide()) { ctx.beginPath(); ctx.moveTo(cx + hw + 26, top); ctx.lineTo(cx + hw + 34, top); ctx.stroke(); }
      ctx.setLineDash([]);
      for (const p of P) {
        ctx.globalAlpha = Math.max(p.a, 0) * (p.seen >= 2 ? 1 : .7);
        ctx.fillStyle = p.seen >= 2 && p.client && p.y > G.low ? SIG : '#fff';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.seen >= 2 ? 2.3 : 1.6, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.fillStyle = SIG;
      for (const q of S) ctx.fillRect(q.x, q.y, 7, 7);
      count.forEach((n, i) => { if (n !== shown[i] && outs[i]) { outs[i].textContent = nf.format(n); shown[i] = n; } });
    }
    function loop(t) {
      if (!run) return;
      const dt = Math.min(t - (last || t), 50); last = t;
      acc += dt * (wide() ? .016 : .011);
      while (acc > 1) { spawn(); acc--; }
      step(); draw(); requestAnimationFrame(loop);
    }
    geo();
    addEventListener('resize', () => { geo(); if (!run) draw(); });
    if (reduce) { for (let i = 0; i < 900; i++) { if (i % 4 === 0) spawn(); step(); } draw(); return; }
    for (let i = 0; i < 260; i++) { if (i % 4 === 0) spawn(); step(); }
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    cv.addEventListener('pointerleave', () => { mouse = null; });
    cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left;
      const cxl = Math.max(G.cx - G.hw * .9, Math.min(G.cx + G.hw * .9, x)); for (let i = 0; i < 24; i++) spawn(cxl + (Math.random() - .5) * 60); });
    const start = () => { if (!run) { run = true; last = 0; requestAnimationFrame(loop); } };
    new IntersectionObserver(([en]) => { if (en.isIntersecting && !document.hidden) start(); else run = false; }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden) run = false; else if (hero.getBoundingClientRect().bottom > 0) start(); });
  }

  // Mode jour / nuit
  const themeBtn = $('.theme');
  const setTheme = t => { if (t === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme'); if (themeBtn) themeBtn.setAttribute('aria-pressed', String(t === 'dark')); try { localStorage.setItem('hz-theme', t); } catch {} };
  try { if (localStorage.getItem('hz-theme') === 'dark') setTheme('dark'); } catch {}
  themeBtn && themeBtn.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  // Titres dont les lettres se mélangent avant de se poser
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&';
  const scramble = el => {
    const nodes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('sup') ? 2 : 1 });
    while (w.nextNode()) if (w.currentNode.nodeValue.trim()) nodes.push([w.currentNode, w.currentNode.nodeValue]);
    let f = 0; const total = 22;
    const tick = () => { f++; nodes.forEach(([n, txt]) => { const keep = Math.floor(txt.length * f / total); n.nodeValue = txt.split('').map((ch, i) => i < keep || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join(''); }); if (f < total) requestAnimationFrame(tick); else nodes.forEach(([n, txt]) => n.nodeValue = txt); };
    tick();
  };
  if (!reduce) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { io.unobserve(en.target); setTimeout(() => scramble(en.target), en.target.tagName === 'H1' ? 400 : 100); } }), { threshold: .4 });
    $$('.scr, .big, .feat h3').forEach(el => io.observe(el));
  }

  // Image d'accueil qui s'incline avec la souris
  const frame = $('.frame'), fin = $('.frame-in');
  if (frame && fin && hasGsap && !reduce && matchMedia('(pointer:fine)').matches) {
    frame.addEventListener('pointermove', e => { const r = frame.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; gsap.to(fin, { rotateY: dx * 6, rotateX: -dy * 6, duration: .6, ease: 'power3.out', overwrite: 'auto' }); });
    frame.addEventListener('pointerleave', () => gsap.to(fin, { rotateY: 0, rotateX: 0, duration: .8, ease: 'power3.out' }));
  }

  // Carrousel « En rotation »
  const track = $('.rotation .prods'), cnt = $('.rot-count');
  if (track) {
    const cards = $$('.prod', track), n = cards.length;
    const step = () => cards[0].offsetWidth + 22;
    $('.rot-next')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    $('.rot-prev')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    const upd = () => { const mid = track.getBoundingClientRect().left + track.clientWidth / 2; let best = 0, bd = 1e9; cards.forEach((c, k) => { const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = k; } }); cards.forEach((c, k) => c.classList.toggle('active', k === best)); if (cnt) cnt.textContent = String(best + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'); };
    track.addEventListener('scroll', upd, { passive: true }); upd();
    cards.forEach(c => c.addEventListener('click', () => c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') track.scrollBy({ left: step(), behavior: 'smooth' }); if (e.key === 'ArrowLeft') track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    track.tabIndex = 0;
  }

  // Filtres de la boutique d'offres
  $$('.cats button').forEach(b => b.addEventListener('click', () => {
    $$('.cats button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f; $$('.item').forEach(it => it.classList.toggle('hide', f !== 'tout' && it.dataset.cat !== f));
  }));
})();
