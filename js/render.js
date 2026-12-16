/* ============================================================
   render.js — build the page DOM from portfolio.json
   ============================================================ */
export const DRAGON_PATH = "M352 124.5l-51.9-13c-6.5-1.6-11.3-7.1-12-13.8s2.8-13.1 8.7-16.1l40.8-20.4L294.4 28.8c-5.5-4.1-7.8-11.3-5.6-17.9S297.1 0 304 0H416h32 16c30.2 0 58.7 14.2 76.8 38.4l57.6 76.8c6.2 8.3 9.6 18.4 9.6 28.8c0 26.5-21.5 48-48 48H538.5c-17 0-33.3-6.7-45.3-18.7L480 160H448v21.5c0 24.8 12.8 47.9 33.8 61.1l106.6 66.6c32.1 20.1 51.6 55.2 51.6 93.1C640 462.9 590.9 512 530.2 512H496 432 32.3c-3.3 0-6.6-.4-9.6-1.4C13.5 507.8 6 501 2.4 492.1C1 488.7 .2 485.2 0 481.4c-.2-3.7 .3-7.3 1.3-10.7c2.8-9.2 9.6-16.7 18.6-20.4c3-1.2 6.2-2 9.5-2.2L433.3 412c8.3-.7 14.7-7.7 14.7-16.1c0-4.3-1.7-8.4-4.7-11.4l-44.4-44.4c-30-30-46.9-70.7-46.9-113.1V181.5v-57zM512 72.3c0-.1 0-.2 0-.3s0-.2 0-.3v.6zm-1.3 7.4L464.3 68.1c-.2 1.3-.3 2.6-.3 3.9c0 13.3 10.7 24 24 24c10.6 0 19.5-6.8 22.7-16.3zM130.9 116.5c16.3-14.5 40.4-16.2 58.5-4.1l130.6 87V227c0 32.8 8.4 64.8 24 93H112c-6.7 0-12.7-4.2-15-10.4s-.5-13.3 4.6-17.7L171 232.3 18.4 255.8c-7 1.1-13.9-2.6-16.9-9s-1.5-14.1 3.8-18.8L130.9 116.5z";

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tags = arr => `<div class="tags">${arr.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>';

function dragonSVG() {
  return `<div class="hero-dragon-wrap"><div class="hero-dragon" id="dragon">
    <svg viewBox="0 0 640 512" aria-hidden="true">
      <defs><linearGradient id="dgrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ff57e6"/><stop offset=".5" stop-color="#b600a8"/><stop offset="1" stop-color="#7621b0"/>
      </linearGradient></defs>
      <path class="dg-fill" d="${DRAGON_PATH}"/>
      <path class="dg-stroke" d="${DRAGON_PATH}"/>
      <circle class="dg-eye" cx="566" cy="112" r="7.5"/>
    </svg></div></div>`;
}

export function renderNav(D) {
  const nav = document.getElementById('navLinks');
  if (nav) nav.innerHTML =
    D.nav.map(n => `<a href="#${n.id}" data-cursor>${esc(n.label)}</a>`).join('') +
    `<a class="nav-cta" href="#contact" data-cursor>Connect</a>`;
  const menu = document.getElementById('menuLinks');
  if (menu) menu.innerHTML = D.nav.map((n, i) =>
    `<a href="#${n.id}" data-cursor><span>0${i + 1}</span>${esc(n.label)}</a>`).join('');
}

export function renderApp(D) {
  const app = document.getElementById('app');
  const I = D.identity;

  const hero = `
  <header class="hero" id="home">
    ${dragonSVG()}
    <div class="hud" aria-hidden="true"><span class="tl"></span><span class="tr"></span><span class="bl"></span><span class="br"></span>
      <div class="hud-tag">// secure session active</div></div>
    <div class="hero-inner">
      <div class="hero-kicker">${esc(I.kicker)}</div>
      <h1 class="hero-name glitch" data-text="${esc(I.first)}">${esc(I.first)}<span class="l2">${esc(I.last)}</span></h1>
      <div class="hero-role"><span class="pre">&gt; </span><span class="typed" id="typed"></span><span class="caret">_</span></div>
      <p class="hero-sub">${esc(I.intro)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#projects" data-cursor>View work ${ARROW}</a>
        <a class="btn btn-ghost" href="${esc(D.social.github)}" target="_blank" rel="noopener" data-cursor>GitHub</a>
      </div>
    </div>
    <div class="scroll-cue">scroll<i></i></div>
  </header>`;

  const about = `
  <section class="sec" id="about">
    <div class="wrap">
      <div class="about-grid">
        <div class="rv rv-l">
          <div class="sec-head"><div class="idx">${esc(D.about.kicker)}</div><h2>${esc(D.about.heading)}</h2></div>
          <p class="about-body" id="aboutBody">${I && D.about.body.split(' ').map(w => `<span class="w">${esc(w)} </span>`).join('')}</p>
          <div class="about-sign">${esc(D.about.signature)}</div>
        </div>
        <div class="stats rv rv-r" id="stats">
          ${D.stats.map(s => `<div class="stat"><div class="num" data-count="${s.value}" data-suffix="${esc(s.suffix || '')}">0</div><div class="lab">${esc(s.label)}</div></div>`).join('')}
        </div>
      </div>
    </div>
  </section>`;

  const arsenal = `
  <section class="sec" id="arsenal">
    <div class="wrap">
      <div class="sec-head rv"><div class="idx">${esc(D.arsenal.kicker)}</div><h2>${esc(D.arsenal.heading)}</h2></div>
      <div class="arsenal-grid stagger">
        ${D.arsenal.items.map(a => `
          <div class="ars panel"><span class="corner a"></span><span class="corner d"></span>
            <div class="anum">// ${esc(a.id)}</div>
            <h3>${esc(a.name)}</h3>
            <p>${esc(a.desc)}</p>
            ${tags(a.tags)}
          </div>`).join('')}
      </div>
    </div>
  </section>`;

  const eg = D.enumgrid;
  const enumgrid = `
  <section class="sec" id="enumgrid">
    <div class="wrap">
      <div class="eg-grid">
        <div class="rv rv-l">
          <div class="idx mono" style="color:var(--mag);font-size:.76rem;letter-spacing:.2em">${esc(eg.kicker)}</div>
          <div class="eg-brand" style="margin-top:.8rem">ENUM<span class="g">GRID</span><span class="eg-ver">${esc(eg.version)}</span></div>
          <p class="eg-body">${esc(eg.body)}</p>
          <ul class="feat">
            ${eg.features.map(f => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${esc(f)}</span></li>`).join('')}
          </ul>
          <div style="margin-top:1.3rem">${tags(eg.tags)}</div>
          <div class="eg-status"><i></i>${esc(eg.status)}</div>
        </div>
        <div class="window rv rv-r">
          <div class="window-bar"><i></i><i></i><i></i><span>enumgrid://cockpit — live</span></div>
          <img src="${esc(eg.image)}" alt="ENUMGRID web cockpit" loading="lazy"/>
          <div class="scan"></div>
        </div>
      </div>
    </div>
  </section>`;

  const projects = `
  <section class="sec" id="projects">
    <div class="wrap">
      <div class="sec-head rv"><div class="idx">// selected work</div><h2>Projects</h2></div>
      <div class="projects">
        ${D.projects.map(p => `
          <article class="proj panel rv${p.featured ? ' win' : ''}">
            <div class="proj-num">${esc(p.num)}</div>
            <div class="proj-mid">
              <div class="proj-role">${esc(p.role)}</div>
              <h3>${esc(p.title)}</h3>
              <p>${esc(p.desc)}</p>
              ${tags(p.tech)}
              <a class="proj-link" href="${esc(p.link)}" target="_blank" rel="noopener" data-cursor>${esc(p.linkLabel)} ${ARROW}</a>
            </div>
            <div class="proj-cta"><a class="btn btn-ghost" href="${esc(p.link)}" target="_blank" rel="noopener" data-cursor>Open</a></div>
          </article>`).join('')}
      </div>
    </div>
  </section>`;

  const journey = `
  <section class="sec" id="journey">
    <div class="wrap">
      <div class="sec-head rv"><div class="idx">// the road so far</div><h2>Journey</h2></div>
      <div class="timeline" id="timeline">
        <div class="tl-line"><div class="tl-fill" id="tlFill"></div></div>
        ${D.journey.map(j => `
          <div class="tl-item">
            <span class="tl-dot"></span>
            <div class="tl-date">${esc(j.date)}</div>
            <h3>${esc(j.title)}</h3>
            <div class="tl-org">${esc(j.org)}</div>
            <p>${esc(j.desc)}</p>
            <span class="tl-chip">${esc(j.tag)}</span>
          </div>`).join('')}
      </div>
    </div>
  </section>`;

  const certs = `
  <section class="sec" id="certs">
    <div class="wrap">
      <div class="sec-head rv"><div class="idx">// credentials</div><h2>Certified</h2></div>
      <div class="filters rv" id="filters">
        ${D.certFilters.map((f, i) => `<button class="fbtn${i === 0 ? ' active' : ''}" data-filter="${esc(f.id)}" data-cursor>${esc(f.label)}</button>`).join('')}
      </div>
      <div class="cert-grid" id="certGrid">
        ${D.certs.map(c => `
          <div class="cert panel" data-cat="${esc(c.cat)}"><span class="corner a"></span><span class="corner d"></span>
            <span class="ct">${esc(c.catLabel)}</span>
            <h3>${esc(c.title)}</h3>
            <p class="meta">${esc(c.meta)}</p>
            ${c.link ? `<a class="clink" href="${esc(c.link)}" target="_blank" rel="noopener" data-cursor>View certificate ${ARROW}</a>` : ''}
          </div>`).join('')}
      </div>
    </div>
  </section>`;

  const S = D.social, C = D.contact;
  const contact = `
  <section class="sec" id="contact">
    <div class="wrap">
      <div class="sec-head rv"><div class="idx">${esc(C.kicker)}</div><h2>${esc(C.heading)}</h2></div>
      <div class="contact-grid">
        <div class="ccards rv rv-l">
          <a class="ccard panel" href="mailto:${esc(S.email)}" data-cursor><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg></div><div><div class="lbl">Email</div><div class="val">${esc(S.email)}</div></div></a>
          <a class="ccard panel" href="${esc(S.whatsapp)}" target="_blank" rel="noopener" data-cursor><div class="ico"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.6.2s-.7.9-.9 1.1c-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.6-2.1-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5s0-.4 0-.5c0-.2-.6-1.5-.9-2.1-.2-.5-.4-.4-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 .9-1 2.3s1 2.7 1.2 2.9c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15l-1.3 4.8 4.9-1.3A10 10 0 1 0 12 2z"/></svg></div><div><div class="lbl">WhatsApp</div><div class="val">${esc(S.whatsappLabel)}</div></div></a>
          <a class="ccard panel" href="${esc(S.linkedin)}" target="_blank" rel="noopener" data-cursor><div class="ico"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zM8.34 18.34V9.75H5.67v8.59h2.67zM7 8.58a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1zm11.34 9.76v-4.93c0-2.55-1.36-3.74-3.18-3.74a2.75 2.75 0 0 0-2.49 1.37h-.04V9.75H9.96v8.59h2.67v-4.25c0-1.12.21-2.2 1.6-2.2 1.37 0 1.39 1.28 1.39 2.27v4.18h2.72z"/></svg></div><div><div class="lbl">LinkedIn</div><div class="val">in/santhakumar-parivallal</div></div></a>
          <a class="ccard panel" href="${esc(S.github)}" target="_blank" rel="noopener" data-cursor><div class="ico"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/></svg></div><div><div class="lbl">GitHub</div><div class="val">@SanthakumarParivallal</div></div></a>
          <div class="ccard panel"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div><div><div class="lbl">Location</div><div class="val">${esc(I.location)}</div></div></div>
        </div>
        <form class="form panel rv rv-r" id="contactForm" novalidate>
          <div class="frow2">
            <div class="field"><label for="cf-name">Name</label><input type="text" id="cf-name" name="name" required placeholder="your_name"></div>
            <div class="field"><label for="cf-email">Email</label><input type="email" id="cf-email" name="email" required placeholder="you@example.com"></div>
          </div>
          <div class="field"><label for="cf-subject">Subject</label><input type="text" id="cf-subject" name="subject" placeholder="re: ..."></div>
          <div class="field"><label for="cf-message">Message</label><textarea id="cf-message" name="message" required placeholder="type your message..."></textarea></div>
          <button type="submit" class="btn btn-primary" id="cf-submit" data-cursor>Transmit <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button>
          <p class="fnote mono" id="cf-note" aria-live="polite"></p>
        </form>
      </div>
    </div>
  </section>`;

  app.innerHTML = hero +
    `<div class="flowline"></div>` + about +
    arsenal +
    `<div class="flowline"></div>` + enumgrid +
    projects +
    `<div class="flowline"></div>` + journey +
    certs +
    contact;
}
