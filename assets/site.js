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
    if (bar) bar.style.height = (h > 0 ? (y / h) * 100 : 0) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Titre découpé en mots
  const h1 = $('h1.split');
  if (h1) h1.innerHTML = h1.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');

  // Texte qui se tape
  const type = $('.type');
  if (type && !reduce) {
    const txt = type.dataset.text; type.textContent = '';
    let i = 0; const tick = () => { type.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(tick, 45 + Math.random() * 40); };
    setTimeout(tick, 350);
  }

  // Points interactifs sur la porte
  $$('.hs').forEach(hs => {
    const b = $('.hs-btn', hs);
    if (hs.getBoundingClientRect().left > innerWidth * 0.6) hs.classList.add('left');
    b.addEventListener('click', () => {
      const open = !hs.classList.contains('open');
      $$('.hs').forEach(o => { o.classList.remove('open'); $('.hs-btn', o).setAttribute('aria-expanded', 'false'); });
      hs.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', ev => { if (!ev.target.closest('.hs')) $$('.hs').forEach(o => o.classList.remove('open')); });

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
    tl.from('h1 .w>span', { yPercent: 110, duration: 1.1, stagger: .07 }, .35)
      .from('.lead,.hero-cta,.meta', { y: 24, opacity: 0, duration: .9, stagger: .1 }, .8)
      .from('.badge', { scale: 0, rotate: -90, duration: 1.1, ease: 'back.out(1.6)' }, 1.1)
      .from('.door', { y: 60, opacity: 0, duration: 1.2 }, .45)
      .from('.hs', { scale: 0, opacity: 0, duration: .5, stagger: .12, ease: 'back.out(2)' }, 1.3);
    gsap.to('.badge', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    $$('.rv').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } }));
    // Grands titres : révélation en diagonale
    $$('.big').forEach(el => gsap.fromTo(el, { clipPath: 'polygon(0% 0%, 0% 0%, -25% 100%, -25% 100%)' },
      { clipPath: 'polygon(0% 0%, 125% 0%, 100% 100%, -25% 100%)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));
    // Images de projet : s'ouvrent depuis une petite boîte
    $$('.case-media .m1').forEach(el => gsap.fromTo(el, { clipPath: 'inset(22% 30% 22% 30% round 14px)', scale: 1.06 },
      { clipPath: 'inset(0% 0% 0% 0% round 14px)', scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 45%', scrub: .6 } }));
    // Images et cartes qui se plient selon la vitesse de défilement
    if (lenis) {
      const bend = $$('.case-media img,.card').map(el => gsap.quickTo(el, 'skewY', { duration: .5, ease: 'power3.out' }));
      lenis.on('scroll', ({ velocity }) => { const k = gsap.utils.clamp(-3.5, 3.5, velocity * -.12); bend.forEach(f => f(k)); });
    }
    $$('.case-media .m2').forEach(el => gsap.fromTo(el, { yPercent: 18 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: el.closest('.case'), start: 'top bottom', end: 'bottom top', scrub: true } }));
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
})();
