/* ============================================================
   main.js — entry: load data, render, wire up, boot
   ============================================================ */
import { renderNav, renderApp } from './render.js';
import { initUI, initLoader } from './interactions.js';
import { initScene3d } from './scene3d.js';

(async function boot() {
  let D;
  try {
    const res = await fetch('data/portfolio.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('http ' + res.status);
    D = await res.json();
  } catch (err) {
    console.error('portfolio data failed:', err);
    const app = document.getElementById('app');
    if (app) app.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:2rem">' +
      '<div><h1 style="font-weight:300;font-size:2.4rem">Santhakumar Parivallal</h1>' +
      '<p class="mono" style="color:#a79fb4;margin-top:1rem">Cyber Security Professional — Birmingham, UK<br><a href="mailto:santha6383@gmail.com" style="color:#ff3df0">santha6383@gmail.com</a></p></div></div>';
    const l = document.getElementById('loader'); if (l) { l.classList.add('done'); setTimeout(() => l.style.display = 'none', 600); }
    document.documentElement.classList.remove('lock');
    return;
  }

  renderNav(D);
  renderApp(D);
  const yr = document.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();

  let scene = null;
  try { scene = initScene3d(); } catch (err) { console.warn('3D scene failed, continuing without it:', err); }

  const ui = initUI(D);
  initLoader(D, () => ui.heroIntro(() => scene && scene.revealHero()));
})();
