/* ============================================================
   main.js — entry: load data, render, wire up
   ============================================================ */
import { render } from './render.js';
import { initUI } from './interactions.js';

(async function boot() {
  let D;
  try {
    const res = await fetch('data/portfolio.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('http ' + res.status);
    D = await res.json();
  } catch (err) {
    console.error('portfolio data failed:', err);
    const app = document.getElementById('app');
    if (app) app.innerHTML =
      '<div style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:2rem">' +
      '<div><h1 class="grad-text" style="font-weight:900;font-size:3rem">Santhakumar Parivallal</h1>' +
      '<p style="color:#2A0A0C;margin-top:1rem">Cyber Security Engineer — Birmingham, UK<br>' +
      '<a href="mailto:santha6383@gmail.com" style="color:#F42F15;font-weight:600">santha6383@gmail.com</a></p></div></div>';
    return;
  }

  render(D);
  initUI(D);
})();
