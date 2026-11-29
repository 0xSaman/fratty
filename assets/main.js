/* =========================================================
   Project ICELAND — site script
   ---------------------------------------------------------
   CONFIG: put the real sponsorship email here. If left empty,
   the email line is hidden and CTAs point to Instagram DM.
   ========================================================= */
const CONTACT_EMAIL = '';
const IG_DM = 'https://ig.me/m/lucasfratti.journey';
const PREP_START = Date.UTC(2026, 0, 1); // project started in January 2026

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const motion = hasGSAP && !reduce;
if (!motion) document.documentElement.classList.add('reduced');
if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------- contact wiring ---------- */
(function contact() {
  if (CONTACT_EMAIL) {
    const l = $('#emailLink');
    l.textContent = CONTACT_EMAIL;
    l.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Project ICELAND — Sponsorship')}`;
    $('#emailLine').hidden = false;
  }
})();

/* ---------- day counter ---------- */
$('#dayN').textContent = Math.max(1, Math.floor((Date.now() - PREP_START) / 864e5) + 1);

/* ---------- nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });

/* ---------- cursor glow ---------- */
if (matchMedia('(hover:hover)').matches && motion) {
  const c = $('#cursor');
  const xTo = gsap.quickTo(c, 'x', { duration: .6, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: .6, ease: 'power3' });
  addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
}

/* =========================================================
   HERO — zoom through the word ICELAND
   ========================================================= */
const hero = { s: 1, ox: 0, oy: 0 };
function layoutHero() {
  const svg = $('#heroMask'), W = innerWidth, H = innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  $('#maskBg').setAttribute('width', W); $('#maskBg').setAttribute('height', H);
  const mobile = W < 760;
  const fs = mobile ? Math.min(W * 0.36, H * 0.3) : Math.min(W * 0.27, H * 0.46);
  const y = (mobile ? H * 0.44 : H * 0.5) + fs * 0.36;
  ['#word', '#word2'].forEach(id => {
    const t = $(id);
    t.setAttribute('x', W / 2); t.setAttribute('y', y);
    t.setAttribute('font-size', fs);
    t.setAttribute('textLength', W * (mobile ? .9 : .88));
    t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  });
  // zoom origin: middle of the stem of "Í"
  try {
    const w = $('#word'), a = w.getStartPositionOfChar(0), b = w.getEndPositionOfChar(0);
    hero.ox = (a.x + b.x) / 2; hero.oy = a.y - fs * 0.3;
  } catch (err) { hero.ox = W * .1; hero.oy = y - fs * .3; }
  applyHero();
}
function applyHero() {
  const t = `translate(${hero.ox} ${hero.oy}) scale(${hero.s}) translate(${-hero.ox} ${-hero.oy})`;
  $('#wordG').setAttribute('transform', t);
  $('#wordG2').setAttribute('transform', t);
}

/* =========================================================
   ROUTE MAP
   ========================================================= */
const STAGES = [
  { k: 'reykjavik', label: 'Reykjavík', dx: -16, dy: -10, a: 'end', name: 'Reykjavík', text: 'Launch from the capital, heading north. From here on, the coast is the only road.' },
  { k: 'westfjords', label: 'Westfjords', dx: -16, dy: 4, a: 'end', name: 'Westfjords', text: 'Some of the most remote coastline in Europe — deep fjords, strong tides and steep walls.' },
  { k: 'hornstrandir', label: 'Hornstrandir', dx: 14, dy: -14, a: 'start', name: 'Hornstrandir', text: 'Uninhabited cliffs, Arctic foxes and open water all the way to Greenland.' },
  { k: 'arctic', label: 'North coast', dx: -14, dy: 34, a: 'end', name: 'North coast', text: 'A few kilometres below the Arctic Circle — the northernmost stretch of the journey.' },
  { k: 'langanes', label: 'Langanes', dx: 18, dy: 4, a: 'start', name: 'Langanes', text: 'The north-east cape: exposed, remote and cold. A crossing to respect.' },
  { k: 'eastfjords', label: 'East Fjords', dx: -14, dy: 34, a: 'end', name: 'East Fjords', text: 'Deep fjords and katabatic winds that pour off the highlands without warning.' },
  { k: 'hofn', label: 'Höfn', dx: 16, dy: 26, a: 'start', name: 'Under the ice cap', text: 'Paddling beneath Vatnajökull — Europe’s largest glacier by volume.' },
  { k: 'vik', label: 'Vík', dx: 0, dy: 34, a: 'middle', name: 'South coast', text: 'Black-sand beaches, open Atlantic swell and few safe landings — the long run home to Reykjavík.' },
];
const FINISH = { name: 'Full circle', text: '~2,000 km. One paddler. Back where it started — with the story of a lifetime.' };
const WP = { reykjavik: [267.3, 523], vik: [501.7, 654.8], hofn: [804.6, 504.7], eastfjords: [924.2, 355.7], langanes: [852.5, 113.7], arctic: [740.8, 67.9], hornstrandir: [230.6, 83.9], westfjords: [174.8, 192.4] };

const route = (function setupRoute() {
  const line = $('#routeLine'), L = line.getTotalLength();
  line.style.strokeDasharray = L; line.style.strokeDashoffset = L;
  // sample the path to find where each waypoint sits along it
  const N = 800, samples = [];
  for (let i = 0; i <= N; i++) { const p = line.getPointAtLength(L * i / N); samples.push([p.x, p.y, L * i / N]); }
  const g = $('#wps');
  STAGES.forEach((s, i) => {
    const [wx, wy] = WP[s.k];
    let best = samples[0], bd = 1e9;
    for (const sm of samples) { const d = (sm[0] - wx) ** 2 + (sm[1] - wy) ** 2; if (d < bd) { bd = d; best = sm; } }
    s.len = i === 0 ? 0 : best[2]; s.x = best[0]; s.y = best[1];
    const wg = document.createElementNS(SVGNS, 'g'); wg.setAttribute('class', 'wp');
    wg.innerHTML = `<circle cx="${s.x}" cy="${s.y}" r="6"/><text x="${s.x + s.dx}" y="${s.y + s.dy}" text-anchor="${s.a}">${s.label}</text>`;
    g.appendChild(wg); s.el = wg;
  });
  STAGES.sort((a, b) => a.len - b.len);
  const bar = $('#routeBar');
  STAGES.concat([FINISH]).forEach(() => bar.appendChild(document.createElement('i')));
  return { line, L, bars: $$('i', bar), last: -1 };
})();

function setRoute(p) {
  const { line, L, bars } = route;
  const d = L * p;
  line.style.strokeDashoffset = L - d;
  const pt = line.getPointAtLength(Math.min(d, L - .01));
  $('#kayak').setAttribute('transform', `translate(${pt.x} ${pt.y})`);
  $('#km').textContent = Math.round(2000 * p).toLocaleString('en-US');
  let idx = 0;
  STAGES.forEach((s, i) => { const on = d >= s.len - 1; s.el.classList.toggle('on', on); if (on) idx = i; });
  if (p > .985) idx = STAGES.length;
  bars.forEach((b, i) => b.classList.toggle('on', i <= idx));
  if (idx !== route.last) {
    route.last = idx;
    const s = idx === STAGES.length ? FINISH : STAGES[idx];
    const box = $('#stage');
    const swap = () => {
      $('#stageN').textContent = idx === STAGES.length ? 'Finish' : `Stage ${String(idx + 1).padStart(2, '0')}`;
      $('#stageT').textContent = s.name; $('#stageP').textContent = s.text;
    };
    if (motion) gsap.timeline().to(box, { opacity: 0, y: -10, duration: .15, onComplete: swap }).to(box, { opacity: 1, y: 0, duration: .3 });
    else swap();
  }
}

/* =========================================================
   BRAND VISUALIZER
   ========================================================= */
(function viz() {
  const input = $('#brand'), cta = $('#vizCta'), hull = $('#hullBrand');
  function update() {
    const raw = input.value.trim();
    const name = raw || 'Your Brand';
    $$('.bname').forEach(el => el.textContent = name.toUpperCase());
    hull.removeAttribute('textLength');
    try { if (hull.getComputedTextLength() > 300) { hull.setAttribute('textLength', 300); hull.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } } catch (e) {}
    if (CONTACT_EMAIL) {
      cta.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Project ICELAND × ${raw || 'Sponsorship'}`)}`;
    } else { cta.href = IG_DM; cta.target = '_blank'; cta.rel = 'noopener'; }
  }
  input.addEventListener('input', update);
  update();
  // typewriter demo until the visitor types
  if (motion) {
    const demo = ['YOUR BRAND', 'YOUR LOGO', 'YOUR NAME'];
    let i = 0, typed = false;
    input.addEventListener('focus', () => { typed = true; });
    ScrollTrigger.create({ trigger: '#visualize', start: 'top 60%', once: true, onEnter: () => {
      const tick = () => { if (typed) return; $$('.bname').forEach(el => el.textContent = demo[i % demo.length]); i++; setTimeout(tick, 1600); };
      tick();
    }});
  }
})();

/* =========================================================
   FILMS — self-hosted player + playlist
   ========================================================= */
(function films() {
  const v = $('#filmVideo'), player = v.closest('.player'), big = $('#bigPlay');
  const play = () => { v.play().catch(() => {}); };
  big.addEventListener('click', play);
  v.addEventListener('play', () => player.classList.add('playing'));
  v.addEventListener('pause', () => player.classList.remove('playing'));
  v.addEventListener('ended', () => {
    player.classList.remove('playing');
    const list = $$('.film'), i = list.findIndex(f => f.classList.contains('on'));
    if (i < list.length - 1) select(list[i + 1], true);
  });
  function select(btn, autoplay) {
    $$('.film').forEach(f => f.classList.toggle('on', f === btn));
    v.pause(); v.src = btn.dataset.src; v.poster = btn.dataset.poster;
    $('#nowTitle').textContent = btn.dataset.title; $('#nowTag').textContent = btn.dataset.tag;
    if (autoplay) play();
  }
  $$('.film').forEach(btn => btn.addEventListener('click', () => {
    select(btn, true);
    if (innerWidth < 820) player.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  // pause when scrolled away
  new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && !v.paused) v.pause(); }), { threshold: .2 }).observe(player);
})();

/* =========================================================
   GALLERY — lightbox
   ========================================================= */
(function gallery() {
  const items = $$('.gal-item'), lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap');
  let cur = 0, lastFocus = null;
  const show = i => {
    cur = (i + items.length) % items.length;
    const src = items[cur].querySelector('img');
    img.src = src.src; img.alt = src.alt; cap.textContent = items[cur].querySelector('figcaption').textContent;
  };
  const open = i => { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-close').focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); };
  items.forEach((it, i) => { it.tabIndex = 0; it.setAttribute('role', 'button');
    it.addEventListener('click', () => open(i));
    it.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }); });
  $('.lb-close').addEventListener('click', close);
  $('.lb-prev').addEventListener('click', () => show(cur - 1));
  $('.lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => { if (lb.hidden) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
})();

/* ---------- quote words ---------- */
(function splitQuote() {
  const q = $('#bandQuote'), cite = q.querySelector('cite');
  const text = q.firstChild.textContent.trim();
  q.firstChild.remove();
  const frag = document.createDocumentFragment();
  text.split(' ').forEach(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s, ' '); });
  q.insertBefore(frag, cite);
})();

/* =========================================================
   BOOT
   ========================================================= */
function finishLoader() {
  const l = $('#loader');
  if (!motion) { l.remove(); return Promise.resolve(); }
  return new Promise(res => {
    gsap.timeline({ onComplete: () => { l.remove(); res(); } })
      .to('.loader .lt span', { y: 0, stagger: .06, duration: .6, ease: 'power4.out' })
      .to('.loader .lbar i', { width: '100%', duration: .7, ease: 'power2.inOut' }, '<.1')
      .to('.loader .lt span', { y: '-110%', stagger: .04, duration: .45, ease: 'power3.in' }, '+=.15')
      .to(l, { opacity: 0, duration: .45 }, '-=.1');
  });
}

Promise.race([document.fonts ? document.fonts.load('400 100px Anton').then(() => document.fonts.ready) : Promise.resolve(), new Promise(r => setTimeout(r, 2500))])
  .then(() => { layoutHero(); return finishLoader(); })
  .then(start);
addEventListener('resize', () => { layoutHero(); });

function start() {
  if (!motion) {
    // static fallbacks
    setRoute(1);
    $('#heroReveal').style.cssText = 'opacity:1;position:relative;padding:60px var(--pad)';
    $('#heroReveal').parentNode.style.height = 'auto';
    return;
  }

  /* hero intro */
  gsap.from('.hero-top, .hero-bottom > *', { y: 30, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out' });
  gsap.from('#heroImg', { scale: 1.5, duration: 2.2, ease: 'power3.out' });

  /* hero zoom-through */
  const htl = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=200%', pin: true, scrub: .6, anticipatePin: 1 }
  });
  htl.to('#heroUi, #scrollCue', { opacity: 0, y: -30, duration: .12, ease: 'none' }, 0)
     .to('#word2', { opacity: 0, duration: .15 }, .05)
     .to(hero, { s: () => Math.max(innerWidth, innerHeight) / 9, duration: .62, ease: 'power3.in', onUpdate: applyHero }, 0)
     .to('#heroImg', { scale: 1.02, duration: .7, ease: 'power1.out' }, 0)
     .to('#heroCover', { opacity: 0, duration: .08 }, .56)
     .to('#heroImg', { filter: 'blur(5px) brightness(.5) saturate(1.2)', duration: .2 }, .55)
     .to('#heroReveal', { opacity: 1, duration: .05 }, .6)
     .from('#heroReveal h1 b', { yPercent: 110, stagger: .06, duration: .2, ease: 'power3.out' }, .6)
     .from('#heroReveal .facts > div', { y: 30, opacity: 0, stagger: .04, duration: .15 }, .75)
     .to({}, { duration: .1 });

  /* route map */
  ScrollTrigger.create({
    trigger: '#route', start: 'top top', end: '+=320%', pin: true, scrub: .4, anticipatePin: 1,
    onUpdate: st => setRoute(st.progress)
  });
  setRoute(0);
  gsap.to('#kRing', { attr: { r: 18 }, opacity: 0, duration: 1.4, repeat: -1, ease: 'power2.out' });

  /* reveals */
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, stagger: .08, duration: 1, ease: 'power3.out', overwrite: true })
  });

  /* about parallax */
  gsap.to('.about-media .a2', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#about', scrub: true } });
  gsap.to('.about-media .a1 img', { yPercent: 8, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '#about', scrub: true } });

  /* quote band */
  gsap.to('#bandBg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.band', scrub: true } });
  gsap.to('#bandQuote .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top 60%', end: 'center 40%', scrub: true } });

  /* gallery stagger */
  gsap.from('.gal-item', { y: 60, opacity: 0, duration: .9, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: '.gal-grid', start: 'top 85%' } });

  /* roadmap bar */
  gsap.to('#tlBar', { width: '100%', ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 80%', end: 'bottom 50%', scrub: true } });
  gsap.from('.step', { y: 30, opacity: 0, stagger: .12, duration: .8, scrollTrigger: { trigger: '#tl', start: 'top 80%' } });

  /* final */
  gsap.to('#finalBg', { yPercent: 10, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.final', scrub: true } });

  ScrollTrigger.refresh();
}
