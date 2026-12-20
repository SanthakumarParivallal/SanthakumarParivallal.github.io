/* ============================================================
   render.js — build the page markup from data/portfolio.json
   All content is the site owner's own data.
   ============================================================ */

const ICON = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ext:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>',
  up:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  github:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.4-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>',
  linkedin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
  mail:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  whatsapp:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M.06 24l1.69-6.16a11.87 11.87 0 1 1 4.3 4.25L.06 24ZM6.37 20.13l.37.22a9.86 9.86 0 1 0-3.34-3.3l.24.38-1 3.65 3.73-.95ZM17.47 14.38c-.15-.25-.55-.4-1.15-.7s-1.35-.65-1.56-.72c-.2-.08-.35-.11-.5.11s-.57.72-.7.87c-.13.15-.26.17-.48.06a8.1 8.1 0 0 1-2.38-1.47 8.96 8.96 0 0 1-1.65-2.05c-.17-.3 0-.44.13-.59.12-.12.26-.31.4-.46.13-.16.17-.27.26-.46.08-.18.04-.34-.02-.46s-.5-1.33-.69-1.82c-.18-.47-.36-.4-.5-.41h-.42c-.15 0-.39.06-.59.28s-.77.75-.77 1.83.79 2.13.9 2.28c.11.15 1.55 2.46 3.76 3.35.52.23.93.36 1.25.46.53.16 1 .14 1.39.09.42-.07 1.3-.54 1.48-1.05.18-.52.18-.96.13-1.05Z"/></svg>',
  pin:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 2c1.1 3.1-1.1 4.3-1.1 6.4 0 1.1 1 2.1 2.1 2.1s2.1-1.1 2.1-3.2c2.1 2 3.2 4.3 3.2 7.1a6.3 6.3 0 1 1-12.6 0c0-3 2-5.2 3.1-7.2.1 2 1.1 3.1 2.2 3.1 1.1 0 2.1-1 2.1-2.1 0-2.2-2.1-3.1-2.2-6.2Z"/></svg>'
};

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- NAV ---------- */
function navHTML(D) {
  const links = D.nav.map(n => `<a href="#${n.id}">${esc(n.label)}</a>`).join('');
  const brandName = D.identity.first.charAt(0) + D.identity.first.slice(1).toLowerCase();
  return `
    <a class="brand" href="#home" aria-label="${esc(D.identity.name)} — home">
      ${ICON.flame}<span>${esc(brandName)}<span class="dot">.</span></span>
    </a>
    <nav class="nav-links" aria-label="Primary">${links}</nav>
    <a class="btn btn-primary nav-cta mag" data-mag="16" href="#contact">Contact ${ICON.arrow}</a>
    <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>`;
}
function menuHTML(D) {
  return D.nav.map(n => `<a href="#${n.id}" data-menu-link>${esc(n.label)}</a>`).join('');
}

/* ---------- HERO ---------- */
function heroHTML(D) {
  const id = D.identity;
  const portrait = id.portrait
    ? `<img src="${esc(id.portrait)}" alt="${esc(id.name)}">`
    : `<div class="portrait-ph">${ICON.flame}<span class="ph-cap">Your photo here</span></div>`;
  return `
  <header class="hero" id="home">
    <div class="hero-inner">
      <div class="hero-head">
        <span class="hero-lead grad-text">Hi, I'm</span>
        <h1 class="hero-name grad-text">${esc(id.first)}</h1>
      </div>
      <div class="hero-portrait mag" id="portrait" data-mag="12">${portrait}</div>
      <div class="hero-foot">
        <p class="hero-tag">${esc(id.heroTagline)}</p>
        <a class="btn btn-primary mag" data-mag="22" href="#contact">Contact me ${ICON.arrow}</a>
      </div>
    </div>
  </header>`;
}

/* ---------- MARQUEE ---------- */
function marqueeHTML(D) {
  const pill = (t, i) => `<span class="mq-item${i % 3 === 2 ? ' fill' : ''}"><span class="star">✦</span>${esc(t)}</span>`;
  const set = D.marquee.map(pill).join('');
  const rot = D.marquee.slice(10).concat(D.marquee.slice(0, 10));
  const set2 = rot.map(pill).join('');
  return `
  <section class="marquee" aria-hidden="true">
    <div class="mq-row" data-mq="1">${set + set}</div>
    <div class="mq-row" data-mq="-1">${set2 + set2}</div>
  </section>`;
}

/* ---------- ABOUT ---------- */
function aboutHTML(D) {
  return `
  <section class="about" id="about">
    <span class="about-blob b1"></span><span class="about-blob b2"></span>
    <h2 class="about-head grad-text fx-clip">About me</h2>
    <p class="about-copy" id="aboutCopy">${esc(D.about.body)}</p>
    <a class="btn btn-primary mag fx fx-d2" data-mag="18" href="#contact">${esc(D.about.signature)} ${ICON.arrow}</a>
  </section>`;
}

/* ---------- ARSENAL (dark services band) ---------- */
function arsenalHTML(D) {
  const items = D.arsenal.items.map(it => `
    <div class="svc">
      <span class="svc-num">${esc(it.id)}</span>
      <div class="svc-body">
        <h3>${esc(it.name)}</h3>
        <p>${esc(it.desc)}</p>
        <div class="svc-tags">${it.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      </div>
    </div>`).join('');
  return `
  <section class="services" id="arsenal">
    <h2 class="services-head fx-clip">${esc(D.arsenal.heading)}</h2>
    <div class="svc-list">${items}</div>
  </section>`;
}

/* ---------- ENUMGRID feature ---------- */
function enumgridHTML(D) {
  const e = D.enumgrid;
  const feats = e.features.map(f => `<li>${ICON.check}<span>${esc(f)}</span></li>`).join('');
  const tags = e.tags.map(t => `<span>${esc(t)}</span>`).join('');
  return `
  <section class="feature" id="enumgrid">
    <div class="feature-inner">
      <div class="feat-text fx">
        <span class="feat-eyebrow">${esc(e.kicker.replace(/^\/\/\s*/, ''))}</span>
        <h2 class="feat-title">${esc(e.name)} <span class="ver">${esc(e.version)}</span></h2>
        <p class="feat-body">${esc(e.body)}</p>
        <ul class="feat-list">${feats}</ul>
        <div class="feat-tags">${tags}</div>
        <span class="feat-status"><i></i>${esc(e.status)}</span>
      </div>
      <div class="feat-shot fx fx-d1">
        <div class="feat-shot-bar"><i></i><i></i><i></i><span>enumgrid — web cockpit</span></div>
        <img src="${esc(e.image)}" alt="ENUMGRID web cockpit" loading="lazy">
      </div>
    </div>
  </section>`;
}

/* ---------- PROJECTS (sticky scaling cards) ---------- */
function projectsHTML(D) {
  const cards = D.projects.map((p, i) => {
    const t = p.tech || [];
    return `
    <div class="proj-slot">
      <article class="proj-card" data-i="${i}">
        <div class="proj-top">
          <div class="proj-id">
            <span class="proj-num grad-text">${esc(p.num)}</span>
            <div class="proj-meta">
              <span class="cat">${esc(p.role)}</span>
              <h3>${esc(p.title)}</h3>
            </div>
          </div>
          <a class="btn btn-ghost mag" data-mag="12" href="${esc(p.link)}" target="_blank" rel="noopener">${esc(p.linkLabel)} ${ICON.ext}</a>
        </div>
        <p class="proj-desc">${esc(p.desc)}</p>
        <div class="proj-media">
          <div class="proj-col">
            <div class="tile a"><span class="tile-n">${esc(p.num)}</span><span class="tile-k">${esc(t[0] || '')}</span></div>
            <div class="tile b"><span class="tile-n">✦</span><span class="tile-k">${esc(t[1] || '')}</span></div>
          </div>
          <div class="tile c"><span class="tile-n">${esc(p.num)}</span><span class="tile-k">${esc(t[2] || t[0] || '')}</span></div>
        </div>
      </article>
    </div>`;
  }).join('');
  return `
  <section class="projects" id="projects">
    <h2 class="projects-head grad-text fx-clip">Projects</h2>
    <div class="proj-stack">${cards}</div>
  </section>`;
}

/* ---------- JOURNEY ---------- */
function journeyHTML(D) {
  const items = D.journey.map(j => `
    <div class="tl-item fx">
      <div class="tl-top">
        <span class="tl-date">${esc(j.date)}</span>
        <span class="tl-chip">${esc(j.tag)}</span>
      </div>
      <h3>${esc(j.title)}</h3>
      <div class="tl-org">${esc(j.org)}</div>
      <p>${esc(j.desc)}</p>
    </div>`).join('');
  return `
  <section class="journey" id="journey">
    <div class="journey-inner">
      <h2 class="journey-head grad-text fx-clip">Journey</h2>
      <div class="tl">${items}</div>
    </div>
  </section>`;
}

/* ---------- CERTS ---------- */
function certsHTML(D) {
  const filters = D.certFilters.map((f, i) =>
    `<button class="fbtn${i === 0 ? ' active' : ''}" data-filter="${esc(f.id)}">${esc(f.label)}</button>`).join('');
  const cards = D.certs.map(c => {
    const link = c.link
      ? `<a class="clink" href="${esc(c.link)}" target="_blank" rel="noopener">Verify ${ICON.ext}</a>` : '';
    return `
    <article class="cert fx-pop" data-cat="${esc(c.cat)}">
      <span class="ct">${esc(c.catLabel)}</span>
      <h3>${esc(c.title)}</h3>
      <span class="meta">${esc(c.meta)}</span>
      ${link}
    </article>`;
  }).join('');
  return `
  <section class="certs" id="certs">
    <div class="certs-inner">
      <h2 class="certs-head grad-text fx-clip">Certifications</h2>
      <div class="filters">${filters}</div>
      <div class="cert-grid" id="certGrid">${cards}</div>
    </div>
  </section>`;
}

/* ---------- CONTACT ---------- */
function contactHTML(D) {
  const s = D.social;
  const card = (ico, lbl, val, href, attrs = '') =>
    `<a class="ccard mag" data-mag="8" href="${esc(href)}" ${attrs}><span class="ico">${ico}</span><span class="ctxt"><span class="lbl">${esc(lbl)}</span><br><span class="val">${esc(val)}</span></span></a>`;
  const cards = [
    card(ICON.mail, 'Email', s.email, 'mailto:' + s.email),
    card(ICON.whatsapp, 'WhatsApp', s.whatsappLabel, s.whatsapp, 'target="_blank" rel="noopener"'),
    card(ICON.linkedin, 'LinkedIn', 'in/santhakumar-parivallal', s.linkedin, 'target="_blank" rel="noopener"'),
    card(ICON.github, 'GitHub', 'SanthakumarParivallal', s.github, 'target="_blank" rel="noopener"'),
    card(ICON.pin, 'Location', D.identity.location, s.linkedin, 'target="_blank" rel="noopener"')
  ].join('');
  return `
  <section class="contact" id="contact">
    <div class="contact-inner">
      <h2 class="contact-head">${esc(D.contact.heading)}</h2>
      <p class="contact-sub">${esc(D.contact.sub)}</p>
      <div class="contact-grid">
        <div class="ccards">${cards}</div>
        <form class="form" id="contactForm" novalidate>
          <div class="frow2">
            <div class="field"><label for="cf-name">Name</label><input id="cf-name" name="name" type="text" autocomplete="name" required></div>
            <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
          </div>
          <div class="field"><label for="cf-msg">Message</label><textarea id="cf-msg" name="message" required></textarea></div>
          <button class="btn btn-primary mag" data-mag="16" type="submit">Send message ${ICON.arrow}</button>
          <p class="fnote" id="cf-note" role="status" aria-live="polite"></p>
        </form>
      </div>
    </div>
  </section>`;
}

/* ---------- FOOTER ---------- */
function footerHTML(D) {
  const s = D.social;
  return `
    <div class="footer-inner">
      <p class="foot-big">${esc(D.about.signature)}</p>
      <div class="foot-row">
        <span>© <span id="year"></span> ${esc(D.identity.name)} — Birmingham, UK</span>
        <div class="foot-links">
          <a href="${esc(s.github)}" target="_blank" rel="noopener">GitHub</a>
          <a href="${esc(s.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
          <a href="mailto:${esc(s.email)}">Email</a>
        </div>
      </div>
    </div>`;
}

/* ---------- entry ---------- */
export function render(D) {
  const q = (s) => document.querySelector(s);
  q('#nav').innerHTML = navHTML(D);
  q('#menu').innerHTML = menuHTML(D);
  q('#app').innerHTML = [
    heroHTML(D), marqueeHTML(D), aboutHTML(D), arsenalHTML(D),
    enumgridHTML(D), projectsHTML(D), journeyHTML(D), certsHTML(D), contactHTML(D)
  ].join('\n');
  q('#footer').innerHTML = footerHTML(D);
  const y = q('#year'); if (y) y.textContent = new Date().getFullYear();
  document.title = `${D.identity.name} — Cyber Security Engineer`;
}
