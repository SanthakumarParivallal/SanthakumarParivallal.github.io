/* ============================================================
   interactions.js — behaviour, motion, hacker FX
   ============================================================ */
const { gsap, ScrollTrigger, Lenis } = window;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- terminal boot loader ---------- */
export function initLoader(D, onDone) {
  const host = document.getElementById('termBody');
  const loader = document.getElementById('loader');
  const lines = D.identity.boot || [];
  if (!host || !loader) { onDone && onDone(); return; }
  if (reduce) { lines.forEach(l => { const d = document.createElement('div'); d.className = 'term-line'; d.style.opacity = 1; d.textContent = l; host.appendChild(d); }); finish(); return; }

  let li = 0;
  function typeLine() {
    if (li >= lines.length) { setTimeout(finish, 420); return; }
    const raw = lines[li], el = document.createElement('div');
    el.className = 'term-line' + (li === lines.length - 1 ? ' term-grant' : (raw.includes('[ ok ]') ? ' ok' : ''));
    el.style.opacity = 1; host.appendChild(el);
    let ci = 0;
    const cur = document.createElement('span'); cur.className = 'term-cursor';
    (function type() {
      el.textContent = raw.slice(0, ci);
      if (ci <= raw.length) { ci++; setTimeout(type, 6 + Math.random() * 16); }
      else { li++; setTimeout(typeLine, 90 + Math.random() * 120); }
    })();
  }
  setTimeout(typeLine, 350);

  function finish() {
    loader.classList.add('done');
    document.documentElement.classList.remove('lock');
    setTimeout(() => { loader.style.display = 'none'; onDone && onDone(); }, 650);
  }
  // hard timeout safety
  setTimeout(() => { if (!loader.classList.contains('done')) finish(); }, 7000);
}

/* ---------- custom cursor ---------- */
function initCursor() {
  if (!fine) return;
  const ring = document.createElement('div'); ring.className = 'cur';
  const dot = document.createElement('div'); dot.className = 'cur-dot';
  document.body.append(ring, dot); document.body.classList.add('has-cursor');
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; }, { passive: true });
  (function loop() { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
  const hot = sel => sel && ring.classList.add('hot'), cold = () => ring.classList.remove('hot');
  document.addEventListener('pointerover', e => { if (e.target.closest('a,button,[data-cursor],input,textarea')) hot(1); });
  document.addEventListener('pointerout', e => { if (e.target.closest('a,button,[data-cursor],input,textarea')) cold(); });
}

/* ---------- smooth scroll ---------- */
function initScroll() {
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true, easing: t => 1 - Math.pow(1 - t, 3) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault();
    document.body.classList.remove('menu-open', 'lock');
    if (lenis) lenis.scrollTo(t, { offset: -10, duration: 1.2 });
    else t.scrollIntoView({ behavior: 'smooth' });
  });
  return lenis;
}

/* ---------- nav / progress / menu / top ---------- */
function initNav() {
  const nav = document.getElementById('nav'), prog = document.getElementById('progress'), top = document.getElementById('toTop');
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 24);
    top.classList.toggle('show', y > 640);
    prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  const burger = document.getElementById('burger');
  burger && burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    document.body.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', open);
  });
  // active link via ScrollTrigger
  document.querySelectorAll('section[id], header[id]').forEach(sec => {
    ScrollTrigger.create({
      trigger: sec, start: 'top 55%', end: 'bottom 55%',
      onToggle: self => { if (self.isActive) setActive(sec.id); }
    });
  });
  function setActive(id) { document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id)); }
}

/* ---------- typed roles ---------- */
function initTyped(roles) {
  const el = document.getElementById('typed'); if (!el || !roles.length) return;
  let ri = 0, ci = 0, del = false;
  (function tick() {
    const w = roles[ri]; el.textContent = w.slice(0, ci);
    let d;
    if (!del && ci < w.length) { ci++; d = 70; }
    else if (!del && ci === w.length) { del = true; d = 1600; }
    else if (del && ci > 0) { ci--; d = 34; }
    else { del = false; ri = (ri + 1) % roles.length; d = 300; }
    setTimeout(tick, d);
  })();
}

/* ---------- scramble text ---------- */
const CH = '!<>-_\\/[]{}=+*^?#%$01abcdef';
function scramble(el) {
  const final = el.dataset.final || el.textContent.trim();
  el.dataset.final = final;
  if (reduce) { el.textContent = final; return; }
  let frame = 0;
  const q = final.split('').map((c, i) => ({ c, s: Math.floor(i * 1.1), e: Math.floor(i * 1.1) + 12 + Math.random() * 14 }));
  cancelAnimationFrame(el._raf);
  (function run() {
    let out = '', done = 0;
    for (const o of q) {
      if (frame >= o.e) { out += o.c; done++; }
      else if (frame >= o.s) out += CH[(Math.random() * CH.length) | 0];
    }
    el.textContent = out; frame++;
    if (done < q.length) el._raf = requestAnimationFrame(run); else el.textContent = final;
  })();
}

/* ---------- reveals ---------- */
function initReveals() {
  gsap.utils.toArray('.rv').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 86%', once: true, onEnter: () => el.classList.add('in') }));
  gsap.utils.toArray('.stagger').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 84%', once: true, onEnter: () => el.classList.add('in') }));
  gsap.utils.toArray('.sec-head h2').forEach(h => ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: () => { h.closest('.sec-head').classList.add('in'); scramble(h); } }));
}

/* ---------- counters ---------- */
function initCounters() {
  document.querySelectorAll('#stats .num').forEach(n => ScrollTrigger.create({
    trigger: n, start: 'top 90%', once: true, onEnter: () => {
      const target = +n.dataset.count || 0, suf = n.dataset.suffix || '', o = { v: 0 };
      gsap.to(o, { v: target, duration: 1.5, ease: 'power2.out', onUpdate: () => n.textContent = Math.round(o.v) + suf });
    }
  }));
}

/* ---------- about word reveal ---------- */
function initAboutWords() {
  const words = gsap.utils.toArray('#aboutBody .w'); if (!words.length) return;
  ScrollTrigger.create({
    trigger: '#aboutBody', start: 'top 80%', end: 'bottom 60%', scrub: true,
    onUpdate: self => { const n = Math.floor(self.progress * words.length * 1.25); words.forEach((w, i) => w.style.opacity = i < n ? 1 : 0.16); }
  });
}

/* ---------- dragon draw + parallax ---------- */
function initDragon() {
  const wrap = document.getElementById('dragon'); if (!wrap) return null;
  const stroke = wrap.querySelector('.dg-stroke');
  try { wrap.style.setProperty('--len', Math.ceil(stroke.getTotalLength())); } catch (e) {}
  if (!reduce) {
    gsap.to(wrap, { yPercent: -16, opacity: 0.22, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
    if (fine) {
      const qx = gsap.quickTo(wrap, 'x', { duration: 0.6, ease: 'power3' });
      const qy = gsap.quickTo(wrap, 'y', { duration: 0.6, ease: 'power3' });
      addEventListener('pointermove', e => { qx((e.clientX / innerWidth - 0.5) * 30); qy((e.clientY / innerHeight - 0.5) * 20); }, { passive: true });
    }
  }
  return () => requestAnimationFrame(() => wrap.classList.add('drawn'));
}

/* ---------- journey timeline scrub ---------- */
function initJourney() {
  const tl = document.getElementById('timeline'); if (!tl) return;
  const fill = document.getElementById('tlFill'), items = gsap.utils.toArray('.tl-item');
  gsap.to(fill, { height: '100%', ease: 'none', scrollTrigger: { trigger: tl, start: 'top 62%', end: 'bottom 72%', scrub: true } });
  items.forEach(it => ScrollTrigger.create({ trigger: it, start: 'top 68%', onEnter: () => it.classList.add('lit'), onLeaveBack: () => it.classList.remove('lit') }));
}

/* ---------- certs filter ---------- */
function initCerts() {
  const grid = document.getElementById('certGrid'), filters = document.getElementById('filters'); if (!grid || !filters) return;
  const cards = [...grid.querySelectorAll('.cert')];
  filters.addEventListener('click', e => {
    const b = e.target.closest('.fbtn'); if (!b) return;
    filters.querySelectorAll('.fbtn').forEach(x => x.classList.remove('active')); b.classList.add('active');
    const f = b.dataset.filter;
    cards.forEach((c, i) => {
      const show = f === 'all' || c.dataset.cat === f;
      if (show) { c.classList.remove('hide'); gsap.fromTo(c, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, delay: i * 0.015, ease: 'power2.out' }); }
      else c.classList.add('hide');
    });
    ScrollTrigger.refresh();
  });
}

/* ---------- contact form (mailto) ---------- */
function initForm(email) {
  const form = document.getElementById('contactForm'); if (!form) return;
  const note = document.getElementById('cf-note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const n = form.name.value.trim(), em = form.email.value.trim(), s = form.subject.value.trim(), m = form.message.value.trim();
    if (!n || !em || !m) { note.textContent = '// error: name, email and message are required'; note.className = 'fnote mono err'; return; }
    const subject = encodeURIComponent(s || `Portfolio contact from ${n}`);
    const body = encodeURIComponent(`${m}\n\n— ${n} (${em})`);
    note.textContent = '// opening your mail client…'; note.className = 'fnote mono ok';
    location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  });
}

/* ---------- panel spotlight + magnetic ---------- */
function initMicro() {
  if (!fine) return;
  document.querySelectorAll('.panel').forEach(p => p.addEventListener('pointermove', e => {
    const r = p.getBoundingClientRect();
    p.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    p.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  document.querySelectorAll('.btn,.nav-cta').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' }));
  });
}

/* ---------- hero intro ---------- */
function heroIntro(startDragon) {
  const tl = gsap.timeline();
  tl.from('.hero-kicker', { y: 20, opacity: 0, duration: 0.6, ease: 'power3.out' })
    .from('.hero-name', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
    .from('.hero-role', { opacity: 0, duration: 0.5 }, '-=0.2')
    .from('.hero-sub', { y: 16, opacity: 0, duration: 0.5 }, '-=0.3')
    .from('.hero-actions', { y: 16, opacity: 0, duration: 0.5 }, '-=0.3')
    .from('.scroll-cue', { opacity: 0, duration: 0.6 }, '-=0.1');
  startDragon && startDragon();
}

export function initUI(D) {
  initCursor();
  initScroll();
  initNav();
  initReveals();
  initCounters();
  initAboutWords();
  initJourney();
  initCerts();
  initForm(D.social.email);
  initMicro();
  initTyped(D.identity.roles);
  const startDragon = initDragon();
  // refresh after fonts/images settle
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
  return { heroIntro: () => heroIntro(startDragon) };
}
