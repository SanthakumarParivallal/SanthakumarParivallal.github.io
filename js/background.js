/* ============================================================
   background.js — matrix rain + particle network (2D canvas)
   ============================================================ */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = matchMedia('(hover: none)').matches;

export function initBackground(pointer) {
  if (reduce) return;
  matrixRain();
  particleNet(pointer);
}

/* ---------- matrix rain ---------- */
function matrixRain() {
  const cv = document.getElementById('matrix');
  if (!cv) return;
  const ctx = cv.getContext('2d', { alpha: true });
  const GLYPHS = 'ｱｶｻﾀﾅﾊﾏﾔﾗﾜ0123456789ABCDEF<>/{}[]#$%&*+=';
  let w, h, cols, drops, fs, dpr;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.width = Math.floor(innerWidth * dpr);
    h = cv.height = Math.floor(innerHeight * dpr);
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    fs = Math.floor((isCoarse ? 15 : 17) * dpr);
    cols = Math.ceil(w / fs);
    drops = new Array(cols).fill(0).map(() => Math.random() * -40);
  }
  size(); addEventListener('resize', size, { passive: true });
  let t = 0;
  (function draw() {
    requestAnimationFrame(draw);
    t++; if (t % 2) return; // ~30fps
    ctx.fillStyle = 'rgba(7,7,10,0.09)';
    ctx.fillRect(0, 0, w, h);
    ctx.font = fs + 'px "JetBrains Mono", monospace';
    for (let i = 0; i < cols; i++) {
      const x = i * fs, y = drops[i] * fs;
      const g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      const lead = Math.random() < 0.05;
      ctx.fillStyle = lead ? 'rgba(242,238,247,0.9)' : (i % 7 === 0 ? 'rgba(53,224,255,0.55)' : 'rgba(224,42,210,0.62)');
      if (y > 0) ctx.fillText(g, x, y);
      if (y > h && Math.random() > 0.975) drops[i] = Math.random() * -20;
      drops[i] += 0.5 + Math.random() * 0.3;
    }
  })();
}

/* ---------- particle network ---------- */
function particleNet(pointer) {
  const cv = document.getElementById('net');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let w, h, dpr, nodes = [];
  const N = isCoarse ? 42 : 90, LINK = 150, mouse = { x: -9999, y: -9999 };
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.width = Math.floor(innerWidth * dpr);
    h = cv.height = Math.floor(innerHeight * dpr);
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    nodes = [];
    for (let i = 0; i < N; i++) nodes.push({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22 * dpr, vy: (Math.random() - 0.5) * 0.22 * dpr,
      r: (Math.random() * 1.6 + 0.6) * dpr
    });
  }
  size(); addEventListener('resize', size, { passive: true });
  addEventListener('pointermove', e => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; }, { passive: true });
  addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  const link = LINK;
  (function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, w, h);
    const l2 = (link * dpr) ** 2;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
      // gentle pull toward pointer
      const dx = mouse.x - n.x, dy = mouse.y - n.y, d2 = dx * dx + dy * dy;
      if (d2 < (200 * dpr) ** 2) { n.x += dx * 0.0016; n.y += dy * 0.0016; }
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.2832);
      ctx.fillStyle = 'rgba(224,42,210,0.55)'; ctx.fill();
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < l2) {
          const o = (1 - d2 / l2) * 0.33;
          ctx.strokeStyle = 'rgba(166,75,224,' + o.toFixed(3) + ')';
          ctx.lineWidth = dpr * 0.6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      // link to pointer
      const a = nodes[i], dx = a.x - mouse.x, dy = a.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < l2) {
        const o = (1 - d2 / l2) * 0.5;
        ctx.strokeStyle = 'rgba(255,61,240,' + o.toFixed(3) + ')';
        ctx.lineWidth = dpr * 0.7;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
  })();
}
