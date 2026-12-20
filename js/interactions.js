/* ============================================================
   interactions.js — motion & behaviour for the modern portfolio
   ============================================================ */
const { gsap, ScrollTrigger, Lenis } = window;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = !!(gsap && ScrollTrigger);
if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

/* ---------- smooth scroll ---------- */
function initLenis() {
  if (reduce || typeof Lenis === 'undefined') return null;
  const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
  function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  if (hasGSAP) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  return lenis;
}

/* ---------- nav: scrolled bar, active link, burger, anchor scroll ---------- */
function initNav(lenis) {
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const scrollTo = (hash) => {
    const el = document.querySelector(hash);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -70 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (hash.length < 2) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    scrollTo(hash);
  });

  const burger = document.getElementById('burger');
  if (burger) burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', String(open));
  });

  // active link via IntersectionObserver
  const links = [...document.querySelectorAll('.nav-links a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const sections = [...map.keys()].map(id => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.remove('active'));
        const a = map.get(en.target.id);
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }
}

/* ---------- hero intro ---------- */
function initHero() {
  const hero = document.querySelector('.hero');
  if (hero) requestAnimationFrame(() => hero.classList.add('ready'));
}

/* ---------- generic fade-ins ---------- */
function initReveals() {
  const items = [...document.querySelectorAll('.fx, .fx-pop, .fx-clip')];
  if (reduce) { items.forEach(el => el.classList.add('in')); return; }

  if (hasGSAP) {
    ScrollTrigger.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (els) => els.forEach(el => el.classList.add('in'))
    });
    return;
  }
  // fallback: IntersectionObserver, with an immediate pass for in-view items
  if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
  const reveal = (el) => el.classList.add('in');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.92) reveal(el); else io.observe(el);
  });
}

/* ---------- scroll-driven marquee ---------- */
function initMarquee() {
  const rows = document.querySelectorAll('.mq-row');
  if (!rows.length) return;
  if (reduce) return;
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    rows.forEach(row => {
      const dir = parseFloat(row.dataset.mq) || 1;
      const r = row.parentElement.getBoundingClientRect();
      const prog = (vh - r.top) / (vh + r.height); // 0..1 as it passes
      const travel = (row.scrollWidth - window.innerWidth) * 0.5;
      const x = (prog - 0.5) * travel * dir * 2;
      row.style.transform = `translate3d(${-x}px,0,0)`;
    });
    ticking = false;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ---------- about: character reveal ---------- */
function initAboutReveal() {
  const el = document.getElementById('aboutCopy');
  if (!el) return;
  const text = el.textContent;
  if (reduce || !hasGSAP) return; // leave plain text
  el.textContent = '';
  const frag = document.createDocumentFragment();
  [...text].forEach(ch => {
    const span = document.createElement('span');
    span.className = 'ch';
    span.textContent = ch;
    frag.appendChild(span);
  });
  el.appendChild(frag);
  const chars = el.querySelectorAll('.ch');
  ScrollTrigger.create({
    trigger: el,
    start: 'top 78%',
    end: 'bottom 55%',
    scrub: true,
    onUpdate: (self) => {
      const n = Math.floor(self.progress * chars.length);
      chars.forEach((c, i) => c.classList.toggle('lit', i < n));
    }
  });
}

/* ---------- projects: sticky stacking + scale ---------- */
function initProjects() {
  const cards = document.querySelectorAll('.proj-card');
  if (!cards.length || !hasGSAP || reduce) return;
  const total = cards.length;
  cards.forEach((card, i) => {
    const target = 1 - (total - 1 - i) * 0.04;
    gsap.to(card, {
      scale: target,
      ease: 'none',
      scrollTrigger: {
        trigger: card.closest('.proj-slot'),
        start: 'top 16%',
        end: 'bottom 16%',
        scrub: true
      }
    });
  });
}

/* ---------- journey: light the dots as they enter ---------- */
function initJourney() {
  const items = document.querySelectorAll('.tl-item');
  if (!items.length || !('IntersectionObserver' in window)) {
    items.forEach(i => i.classList.add('lit')); return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('lit'); });
  }, { rootMargin: '-40% 0px -40% 0px' });
  items.forEach(i => io.observe(i));
}

/* ---------- certs: filter ---------- */
function initCertFilter() {
  const grid = document.getElementById('certGrid');
  if (!grid) return;
  const btns = document.querySelectorAll('.fbtn');
  const cards = [...grid.querySelectorAll('.cert')];
  btns.forEach(btn => btn.addEventListener('click', () => {
    btns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.cat === f;
      c.classList.toggle('hide', !show);
    });
  }));
}

/* ---------- magnetic hover ---------- */
function initMagnetic() {
  if (reduce || matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.mag').forEach(el => {
    const strength = parseFloat(el.dataset.mag) || 14;
    let raf = 0, tx = 0, ty = 0;
    const apply = () => { el.style.transform = `translate(${tx}px, ${ty}px)`; raf = 0; };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      tx = (mx / r.width) * strength * 2;
      ty = (my / r.height) * strength * 2;
      el.classList.add('dragging');
      if (!raf) raf = requestAnimationFrame(apply);
    });
    el.addEventListener('pointerleave', () => {
      tx = ty = 0; el.classList.remove('dragging');
      el.style.transform = '';
    });
  });
}

/* ---------- to-top ---------- */
function initToTop(lenis) {
  const btn = document.getElementById('toTop');
  if (!btn) return;
  const onScroll = () => btn.classList.toggle('show', window.scrollY > 700);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}

/* ---------- contact form (mailto) ---------- */
function initContactForm(D) {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const note = document.getElementById('cf-note');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const msg = form.message.value.trim();
    if (!name || !email || !msg) {
      note.textContent = 'Please fill in every field.';
      note.className = 'fnote err';
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${msg}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:${D.social.email}?subject=${subject}&body=${body}`;
    note.textContent = 'Opening your email app…';
    note.className = 'fnote ok';
  });
}

/* ---------- entry ---------- */
export function initUI(D) {
  const lenis = initLenis();
  initNav(lenis);
  initHero();
  initReveals();
  initMarquee();
  initAboutReveal();
  initProjects();
  initJourney();
  initCertFilter();
  initMagnetic();
  initToTop(lenis);
  initContactForm(D);
  if (hasGSAP) requestAnimationFrame(() => ScrollTrigger.refresh());
}
