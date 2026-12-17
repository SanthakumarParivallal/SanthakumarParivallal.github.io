/* ============================================================
   scene3d.js — cinematic WebGL world (three.js r123)
   A scroll-driven flight through a neon data-tunnel with an
   extruded 3D dragon sigil anchoring the hero.
   ============================================================ */
import * as THREE from 'three';
import { SVGLoader } from '/assets/vendor/SVGLoader.js';
import { DRAGON_PATH } from './render.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = matchMedia('(hover:none)').matches;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

export function initScene3d() {
  const canvas = document.getElementById('webgl');
  if (!canvas || !window.WebGLRenderingContext) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isCoarse, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { console.warn('[scene3d] WebGL unavailable', e); return null; }

  const DPRCAP = isCoarse ? 1.6 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPRCAP));
  renderer.setSize(innerWidth, innerHeight);
  renderer.setClearColor(0x05050a, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05050a, 0.016);

  const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, 0.1, 180);
  camera.position.set(0, 0, 15);

  /* ---------- lights ---------- */
  scene.add(new THREE.AmbientLight(0x4a4068, 0.75));
  const magL = new THREE.PointLight(0xff3df0, 1.35, 140); magL.position.set(13, 10, 16); scene.add(magL);
  const cyL = new THREE.PointLight(0x35e0ff, 1.0, 140); cyL.position.set(-15, -7, 11); scene.add(cyL);
  const keyL = new THREE.DirectionalLight(0xffffff, 0.28); keyL.position.set(0, 7, 9); scene.add(keyL);

  /* ---------- tunnel grids (floor + ceiling) ---------- */
  const DIV = 80, GSIZE = 170, CELL = GSIZE / DIV;
  const gridGroup = new THREE.Group();
  function mkGrid(y, c1, c2) {
    const g = new THREE.GridHelper(GSIZE, DIV, c1, c2);
    g.position.y = y;
    g.material.transparent = true; g.material.opacity = 0.7; g.material.depthWrite = false;
    return g;
  }
  const floor = mkGrid(-6.0, 0xff3df0, 0x7a2bb0);
  const ceil = mkGrid(7.4, 0x35e0ff, 0x3a2a7a);
  gridGroup.add(floor, ceil);
  scene.add(gridGroup);

  /* ---------- particle fields (world-static, camera flies through) ---------- */
  function mkPoints(n, color, size, sx, sy, sz) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * sx;
      pos[i * 3 + 1] = (Math.random() - 0.5) * sy;
      pos[i * 3 + 2] = 12 - Math.random() * sz;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    return new THREE.Points(geo, mat);
  }
  const field = new THREE.Group();
  field.add(mkPoints(isCoarse ? 520 : 900, 0xe02ad2, 0.078, 78, 48, 150));
  field.add(mkPoints(isCoarse ? 260 : 460, 0x35e0ff, 0.062, 78, 48, 150));
  field.add(mkPoints(isCoarse ? 90 : 150, 0xf2eef7, 0.05, 66, 40, 140));
  scene.add(field);

  /* ---------- drifting wireframe shards ---------- */
  const shards = new THREE.Group();
  for (let i = 0; i < (isCoarse ? 5 : 9); i++) {
    const geo = new THREE.IcosahedronGeometry(0.7 + Math.random() * 1.7, 0);
    const mat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x35e0ff : 0x7621b0, wireframe: true, transparent: true, opacity: 0.5 });
    const m = new THREE.Mesh(geo, mat);
    m.position.set((Math.random() - 0.5) * 44, (Math.random() - 0.5) * 24, 2 - Math.random() * 80);
    m.userData.sp = (Math.random() - 0.5) * 0.012;
    shards.add(m);
  }
  scene.add(shards);

  /* ---------- extruded 3D dragon sigil ---------- */
  const dragon = new THREE.Group();
  dragon.visible = false;
  scene.add(dragon);
  let dFill = null, dEdge = null;
  try {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512"><path d="${DRAGON_PATH}"/></svg>`;
    const parsed = new SVGLoader().parse(svg);
    const shapes = [];
    parsed.paths.forEach(p => p.toShapes().forEach(s => shapes.push(s)));
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 82, bevelEnabled: true, bevelThickness: 7, bevelSize: 4, bevelSegments: 2, steps: 1 });
    geo.scale(1, -1, 1);          // SVG y-axis points down
    geo.center();
    geo.computeBoundingBox();
    const bb = geo.boundingBox, maxDim = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
    const s = 1 / maxDim;
    geo.scale(s, s, s);           // normalise to ~1 unit
    const fillMat = new THREE.MeshStandardMaterial({ color: 0x1b0421, emissive: 0xe02ad2, emissiveIntensity: 0.46, metalness: 0.82, roughness: 0.3, transparent: true, opacity: 1 });
    dFill = new THREE.Mesh(geo, fillMat);
    dEdge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: 0xff6cf2, transparent: true, opacity: 0.9 }));
    dragon.add(dFill, dEdge);
  } catch (e) { console.warn('[scene3d] dragon build failed', e); }
  const HERO_SCALE = 6.7;

  /* ---------- state ---------- */
  let sp = 0, tp = 0;                 // scroll progress (eased / target)
  let px = 0, py = 0, tpx = 0, tpy = 0;
  let intro = reduce ? 1 : 0, introTarget = reduce ? 1 : 0;
  const t0 = performance.now();
  let raf = 0, running = true;

  function computeTP() {
    const h = document.documentElement.scrollHeight - innerHeight;
    tp = h > 0 ? clamp(scrollY / h, 0, 1) : 0;
  }
  addEventListener('scroll', computeTP, { passive: true });
  computeTP();
  if (!isCoarse) addEventListener('pointermove', e => { tpx = e.clientX / innerWidth - 0.5; tpy = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPRCAP));
    renderer.setSize(innerWidth, innerHeight);
    computeTP();
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running && !reduce) loop();
  });

  function updateCamera(p) {
    const z = 15 - p * 48;
    const bx = Math.sin(p * 6.5) * 2.4 * (0.4 + p * 0.8);
    const by = -p * 2.2 + Math.sin(p * Math.PI * 1.2) * -1.1;
    // progressive downward pitch reveals the tunnel floor during the flight (hero stays level)
    const tilt = clamp((p - 0.06) / 0.5, 0, 1) * 2.8;
    camera.position.x = lerp(camera.position.x, bx + px * 2.6, 0.1);
    camera.position.y = lerp(camera.position.y, by + py * 1.6, 0.1);
    camera.position.z = z;
    camera.lookAt(Math.sin(p * 6.5 + 0.7) * 1.6 + px * 1.2, by * 0.5 + py * 0.8 - tilt, z - 12);
  }

  function frame() {
    const t = (performance.now() - t0) / 1000;
    sp = lerp(sp, tp, 0.08);
    px = lerp(px, tpx, 0.06); py = lerp(py, tpy, 0.06);
    if (!reduce) intro = lerp(intro, introTarget, 0.045);

    updateCamera(sp);

    const flow = (t * 2.2) % CELL;
    floor.position.z = flow; ceil.position.z = flow;
    gridGroup.position.z = camera.position.z;

    field.rotation.z = t * 0.01;
    shards.children.forEach(m => { m.rotation.x += m.userData.sp; m.rotation.y += m.userData.sp * 0.7; });

    if (dragon.children.length) {
      const vis = sp < 0.17 && intro > 0.02;
      dragon.visible = vis;
      if (vis) {
        const fade = clamp(1 - sp / 0.17, 0, 1) * clamp(intro, 0, 1);
        dragon.position.set(0, 1.2 + Math.sin(t * 0.7) * 0.35, 2);
        const spinIn = (1 - intro) * Math.PI * 1.1;
        dragon.rotation.y = -0.45 + Math.sin(t * 0.45) * 0.18 + px * 0.5 - spinIn + sp * 2.1;
        dragon.rotation.x = Math.sin(t * 0.3) * 0.08 - py * 0.35;
        dragon.scale.setScalar(HERO_SCALE * (0.45 + 0.55 * intro) * (1 - sp * 0.55));
        if (dFill) dFill.material.opacity = fade;
        if (dEdge) dEdge.material.opacity = fade * 0.95;
      }
    }

    renderer.render(scene, camera);
  }

  function loop() { if (!running) return; raf = requestAnimationFrame(loop); frame(); }

  if (reduce) {
    intro = 1; updateCamera(0);
    if (dragon.children.length) { dragon.visible = true; dragon.scale.setScalar(HERO_SCALE); dragon.position.set(0, 0, 2); }
    renderer.render(scene, camera);
  } else {
    loop();
  }

  return {
    revealHero() { introTarget = 1; },
    dispose() { running = false; cancelAnimationFrame(raf); try { renderer.dispose(); } catch (e) {} }
  };
}
