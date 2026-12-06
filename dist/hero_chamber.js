// Three.js 3D PCB Engineering Chamber & Mechanical A.R. Labs Sculpture
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

const canvas = document.getElementById('hero-chamber-canvas');
const container = document.getElementById('hero-shadowbox');
if (canvas && container) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0d10);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 60);
  const baseCam = new THREE.Vector3(-0.35, 0.35, 8.6);
  const baseLook = new THREE.Vector3(0.35, -0.05, -1.2);
  camera.position.copy(baseCam);
  camera.lookAt(baseLook);

  scene.add(new THREE.AmbientLight(0xdbeafe, 0.25));
  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.4);
  keyLight.position.set(3.5, 6.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.35);
  rimLight.position.set(-6, 3, 2);
  scene.add(rimLight);
  const warmFill = new THREE.PointLight(0xff6b2b, 4.5, 11, 1.4);
  warmFill.position.set(2.5, 0.2, 0.6);
  scene.add(warmFill);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  function createPcbMaps(w, h, seed) {
    const colC = document.createElement('canvas'); colC.width = w; colC.height = h;
    const rghC = document.createElement('canvas'); rghC.width = w; rghC.height = h;
    const c = colC.getContext('2d'), r = rghC.getContext('2d');
    c.fillStyle = '#111316'; c.fillRect(0, 0, w, h);
    r.fillStyle = '#cfcfcf'; r.fillRect(0, 0, w, h);
    let s = seed;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    c.strokeStyle = 'rgba(255,255,255,0.025)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const buses = Math.floor(w / 48);
    for (let i = 0; i < buses; i++) {
      let px = Math.floor(rnd() * (w / 16)) * 16;
      let py = Math.floor(rnd() * (h / 16)) * 16;
      const lw = rnd() > 0.7 ? 4 : 2.2;
      c.strokeStyle = rnd() > 0.35 ? '#c88035' : '#dfb062';
      c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
      r.strokeStyle = '#383838'; r.lineWidth = lw;
      c.beginPath(); c.moveTo(px, py);
      r.beginPath(); r.moveTo(px, py);
      const segs = 4 + Math.floor(rnd() * 5);
      for (let g = 0; g < segs; g++) {
        const dir = Math.floor(rnd() * 4);
        const len = (2 + Math.floor(rnd() * 7)) * 20;
        if (dir === 0) px += len;
        else if (dir === 1) py += len;
        else if (dir === 2) { px += len * 0.7; py += len * 0.7; }
        else { px -= len * 0.7; py += len * 0.7; }
        c.lineTo(px, py); r.lineTo(px, py);
      }
      c.stroke(); r.stroke();
      c.fillStyle = '#eab308'; c.beginPath(); c.arc(px, py, 5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#090a0c'; c.beginPath(); c.arc(px, py, 2, 0, Math.PI * 2); c.fill();
      r.fillStyle = '#262626'; r.beginPath(); r.arc(px, py, 5, 0, Math.PI * 2); r.fill();
    }
    c.fillStyle = 'rgba(235,240,245,0.45)'; c.font = 'bold 13px monospace';
    const tags = ['U1','R12','C4','L2','GND','VCC_5V','CLK','MOSI','J3','SW1'];
    for (let t = 0; t < 26; t++) { c.fillText(tags[t % tags.length], rnd() * (w - 80) + 20, rnd() * (h - 40) + 20); }
    const map = new THREE.CanvasTexture(colC); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = maxAniso;
    const roughMap = new THREE.CanvasTexture(rghC); roughMap.anisotropy = maxAniso;
    return { map, roughMap };
  }

  const chamber = new THREE.Group();
  scene.add(chamber);
  const backM = createPcbMaps(2048, 1024, 101);
  const floorM = createPcbMaps(2048, 1024, 202);
  const wallM = createPcbMaps(1024, 1024, 303);
  function pcbMat(m) { return new THREE.MeshStandardMaterial({ map: m.map, roughnessMap: m.roughMap, roughness: 0.85, metalness: 0.32 }); }
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 9.2), pcbMat(backM));
  backPlane.position.set(0, 0.4, -4.6); backPlane.receiveShadow = true; chamber.add(backPlane);
  const floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 10.5), pcbMat(floorM));
  floorPlane.rotation.x = -Math.PI / 2; floorPlane.position.set(0, -3.55, 0.2); floorPlane.receiveShadow = true; chamber.add(floorPlane);
  const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 10.5), pcbMat(floorM));
  ceilPlane.rotation.x = Math.PI / 2; ceilPlane.position.set(0, 4.45, 0.2); chamber.add(ceilPlane);
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.2), pcbMat(wallM));
  leftWall.rotation.y = Math.PI / 2; leftWall.position.set(-8.2, 0.4, 0.2); chamber.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.2), pcbMat(wallM));
  rightWall.rotation.y = -Math.PI / 2; rightWall.position.set(8.2, 0.4, 0.2); chamber.add(rightWall);

  const silverMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, metalness: 0.92, roughness: 0.2 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97736, metalness: 0.92, roughness: 0.18 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.88, roughness: 0.24 });
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, metalness: 0.15, roughness: 0.55 });
  const resBodyMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa0, roughness: 0.45, metalness: 0.05 });
  const ledColors = [0xef4444, 0x22c55e, 0xeab308, 0xf97316];
  const bandColors = [0xb91c1c, 0x0284c7, 0x16a34a, 0xd97706];

  function makeResistor(idx) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 14), resBodyMat);
    body.rotation.z = Math.PI / 2; g.add(body);
    for (let b = 0; b < 3; b++) {
      const bm = new THREE.MeshStandardMaterial({ color: bandColors[(idx + b) % bandColors.length], roughness: 0.35 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.089, 0.089, 0.032, 14), bm);
      band.rotation.z = Math.PI / 2; band.position.x = -0.09 + b * 0.085; g.add(band);
    }
    const leadL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 8), silverMat);
    leadL.rotation.z = Math.PI / 2; leadL.position.x = -0.26; g.add(leadL);
    const leadR = leadL.clone(); leadR.position.x = 0.26; g.add(leadR);
    return g;
  }
  function makeCoil() {
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.038, 10, 22), copperMat);
      t.position.x = (i - 3) * 0.068; t.rotation.y = Math.PI / 2; g.add(t);
    }
    return g;
  }
  function makeCap(h) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, h, 20), chipMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 20), silverMat);
    cap.position.y = h * 0.5 + 0.01; g.add(body, cap);
    return g;
  }
  function makeChip(w, d) {
    const g = new THREE.Group();
    const pkg = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), chipMat);
    pkg.castShadow = true; g.add(pkg);
    const pins = Math.max(3, Math.floor(w / 0.14));
    for (let i = 0; i < pins; i++) {
      const px = -w * 0.42 + (i / (pins - 1 || 1)) * w * 0.84;
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.14), silverMat);
      p1.position.set(px, -0.04, d * 0.5 + 0.05); g.add(p1);
      const p2 = p1.clone(); p2.position.z = -d * 0.5 - 0.05; g.add(p2);
    }
    return g;
  }
  function makeLed(ci) {
    const col = ledColors[ci % ledColors.length];
    const lm = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.9, roughness: 0.15, metalness: 0.1 });
    const g = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), lm);
    dome.position.y = 0.09;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14), lm);
    g.add(dome, base); return g;
  }

  let cs = 42; function cr() { cs = (cs * 1664525 + 1013904223) >>> 0; return cs / 4294967296; }
  for (let i = 0; i < 14; i++) {
    const x = -6.8 + i * 1.05, z = -3.6 + cr() * 4.2;
    if (x > 0.2 && x < 5.8 && z > -2.4 && z < 0.8) continue;
    const r = makeResistor(i); r.position.set(x, -3.44, z); r.rotation.y = cr() > 0.5 ? 0 : Math.PI / 2; chamber.add(r);
  }
  [[-5.8,-0.8],[-3.8,-2.2],[0.1,-1.5],[-2.1,-3.1],[6.4,-0.7]].forEach((p, idx) => {
    const ch = makeChip(0.75 + (idx % 2) * 0.4, 0.55); ch.position.set(p[0], -3.48, p[1]); chamber.add(ch);
  });
  [[-6.3,0.4],[-1.0,-2.8],[6.5,-2.6]].forEach(p => { const co = makeCoil(); co.position.set(p[0], -3.35, p[1]); chamber.add(co); });
  [[-4.9,-0.6],[-3.2,-1.1],[-1.4,-0.8],[0.1,-2.2],[-2.5,-2.4]].forEach((p, i) => { const ld = makeLed(i); ld.position.set(p[0], -3.5, p[1]); chamber.add(ld); });
  [[-7.2,-2.2],[7.1,-1.4],[-7.1,0.5]].forEach(p => { const cp = makeCap(0.65); cp.position.set(p[0], -3.22, p[1]); chamber.add(cp); });
  for (let i = 0; i < 12; i++) {
    const r = makeResistor(i + 2); r.rotation.x = Math.PI / 2;
    r.position.set(-6.5 + i * 1.2, 2.2 + (i % 3) * 0.65, -4.48); chamber.add(r);
  }
  [[-3.6,2.8],[0.4,2.6],[4.5,3.1]].forEach(p => { const co = makeCoil(); co.rotation.x = Math.PI / 2; co.position.set(p[0], p[1], -4.42); chamber.add(co); });
  [[-2.2,2.7],[-1.6,2.7],[-1.0,2.7],[-0.4,2.7]].forEach((p, i) => { const ld = makeLed(i); ld.rotation.x = Math.PI / 2; ld.position.set(p[0], p[1], -4.5); chamber.add(ld); });
  for (let i = 0; i < 6; i++) {
    const rl = makeResistor(i); rl.rotation.z = Math.PI / 2; rl.position.set(-8.08, -1.5 + i * 0.8, -3.2 + (i % 2) * 1.4); chamber.add(rl);
    const rr = makeResistor(i + 1); rr.rotation.z = Math.PI / 2; rr.position.set(8.08, -1.4 + i * 0.8, -3.0 + (i % 2) * 1.5); chamber.add(rr);
    const lc = makeLed(i); lc.rotation.x = Math.PI; lc.position.set(-6.2 + i * 1.8, 4.4, -2.5 + (i % 2) * 1.2); chamber.add(lc);
  }

  function createGear(teeth, radius, thick, mat, spokes) {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    const innerR = radius * 0.84, outerR = radius;
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22, a2 = a0 + step * 0.32, a3 = a0 + step * 0.62, a4 = a0 + step * 0.72;
      if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
      shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
      shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
    }
    shape.closePath();
    const cutout = new THREE.Path(); cutout.absarc(0, 0, radius * 0.56, 0, Math.PI * 2, true); shape.holes.push(cutout);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 }), mat);
    rim.geometry.center(); g.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, thick * 1.35, 16), silverMat);
    hub.rotation.x = Math.PI / 2; g.add(hub);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, thick * 1.9, 12), copperMat);
    axle.rotation.x = Math.PI / 2; g.add(axle);
    for (let s = 0; s < spokes; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.58, radius * 0.11, thick * 0.7), mat);
      sp.rotation.z = (s * Math.PI) / spokes; sp.position.set(Math.cos(sp.rotation.z) * radius * 0.35, Math.sin(sp.rotation.z) * radius * 0.35, 0); g.add(sp);
    }
    return g;
  }

  const sculpture = new THREE.Group();
  sculpture.position.set(2.45, -3.55, -0.95);
  sculpture.rotation.set(0, -0.44, 0.052);
  scene.add(sculpture);

  const alumMat = new THREE.MeshStandardMaterial({ color: 0xd8dde6, metalness: 0.93, roughness: 0.22 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xeaf4ff, transmission: 0.88, opacity: 1, transparent: true, ior: 1.5, thickness: 0.45, roughness: 0.06, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.05 });
  const glowTubeMat = new THREE.MeshStandardMaterial({ color: 0xff6b2b, emissive: 0xff4d1c, emissiveIntensity: 1.65, metalness: 0.4, roughness: 0.2 });

  function buildGlassLetter(outerPts, holePtsList, depth) {
    const grp = new THREE.Group();
    const shape = new THREE.Shape();
    outerPts.forEach((p, i) => i === 0 ? shape.moveTo(p[0], p[1]) : shape.lineTo(p[0], p[1]));
    shape.closePath();
    holePtsList.forEach(hp => {
      const h = new THREE.Path(); hp.forEach((p, i) => i === 0 ? h.moveTo(p[0], p[1]) : h.lineTo(p[0], p[1])); h.closePath(); shape.holes.push(h);
    });
    const paneGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
    const frontGlass = new THREE.Mesh(paneGeo, glassMat); frontGlass.position.z = depth * 0.5 - 0.04; grp.add(frontGlass);
    const backGlass = new THREE.Mesh(paneGeo, glassMat); backGlass.position.z = -depth * 0.5 - 0.02; grp.add(backGlass);
    function addPerimeterWall(pts) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        if (len < 0.01) continue;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.09, depth), alumMat);
        beam.position.set((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, 0);
        beam.rotation.z = Math.atan2(dy, dx); beam.castShadow = true; grp.add(beam);
      }
    }
    addPerimeterWall(outerPts);
    holePtsList.forEach(addPerimeterWall);
    return grp;
  }

  const aOuter = [[-1.55,0],[-0.95,0],[-0.62,1.15],[0.62,1.15],[0.95,0],[1.55,0],[0.38,4.1],[-0.38,4.1]];
  const aHole = [[-0.42,1.72],[0.42,1.72],[0,3.25]];
  const letterA = buildGlassLetter(aOuter, [aHole], 0.92);
  letterA.position.set(-1.75, 0, 0); sculpture.add(letterA);
  const aLight = new THREE.PointLight(0xff7722, 3.2, 4.5); aLight.position.set(0, 2.4, 0.1); letterA.add(aLight);
  const aPcbL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.55, 0.45), new THREE.MeshStandardMaterial({ color: 0x0b4f2a, roughness: 0.4 }));
  aPcbL.position.set(-0.92, 0.9, -0.05); aPcbL.rotation.z = -0.32; letterA.add(aPcbL);
  const aPcbR = aPcbL.clone(); aPcbR.position.x = 0.92; aPcbR.rotation.z = 0.32; letterA.add(aPcbR);
  const gears = [];
  const gSpecsA = [
    { t: 18, r: 0.46, x: 0.0, y: 3.45, z: 0.06, mat: alumMat, sp: 6, w: 0.55 },
    { t: 14, r: 0.34, x: -0.36, y: 2.75, z: -0.06, mat: copperMat, sp: 5, w: -0.74 },
    { t: 14, r: 0.34, x: 0.36, y: 2.75, z: 0.04, mat: brassMat, sp: 5, w: -0.74 },
    { t: 12, r: 0.28, x: -0.58, y: 2.18, z: 0.08, mat: alumMat, sp: 4, w: 0.90 },
    { t: 12, r: 0.28, x: 0.58, y: 2.18, z: -0.05, mat: copperMat, sp: 4, w: 0.90 },
    { t: 10, r: 0.22, x: 0.0, y: 1.44, z: 0.0, mat: brassMat, sp: 4, w: -1.12 }
  ];
  gSpecsA.forEach(gs => {
    const g = createGear(gs.t, gs.r, 0.14, gs.mat, gs.sp);
    g.position.set(gs.x, gs.y, gs.z); letterA.add(g); gears.push({ mesh: g, w: gs.w });
  });

  function makePeriodCube(x) {
    const p = buildGlassLetter([[-0.26,0],[0.26,0],[0.26,0.52],[-0.26,0.52]], [], 0.65);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 12), glowTubeMat);
    core.position.set(0, 0.26, 0); p.add(core); p.position.set(x, 0, 0.08); sculpture.add(p);
  }
  makePeriodCube(-0.08);

  const rOuter = [[-1.15,0],[-0.55,0],[-0.55,1.72],[0.02,1.72],[0.68,0],[1.32,0],[0.55,1.82],[0.98,2.15],[1.18,2.65],[1.18,3.32],[0.92,3.82],[0.35,4.1],[-1.15,4.1]];
  const rHole = [[-0.55,2.32],[0.32,2.32],[0.62,2.58],[0.62,3.26],[0.32,3.52],[-0.55,3.52]];
  const letterR = buildGlassLetter(rOuter, [rHole], 0.92);
  letterR.position.set(1.45, 0, 0); sculpture.add(letterR);
  const rLight = new THREE.PointLight(0xff5a1f, 3.8, 5.0); rLight.position.set(0.1, 2.2, 0.15); letterR.add(rLight);
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.85, 0.2, 0), new THREE.Vector3(-0.85, 3.8, 0),
    new THREE.Vector3(0.45, 3.8, 0), new THREE.Vector3(0.88, 3.1, 0),
    new THREE.Vector3(0.55, 2.1, 0), new THREE.Vector3(0.25, 1.95, 0),
    new THREE.Vector3(0.95, 0.25, 0)
  ]);
  letterR.add(new THREE.Mesh(new THREE.TubeGeometry(tubeCurve, 44, 0.065, 10, false), glowTubeMat));
  [
    { t: 16, r: 0.34, x: -0.82, y: 2.8, z: 0.08, mat: alumMat, sp: 5, w: 0.62 },
    { t: 12, r: 0.26, x: -0.82, y: 2.22, z: -0.04, mat: brassMat, sp: 4, w: -0.81 },
    { t: 14, r: 0.30, x: 0.85, y: 2.95, z: 0.04, mat: copperMat, sp: 5, w: 0.70 },
    { t: 12, r: 0.25, x: 0.42, y: 1.05, z: 0.05, mat: alumMat, sp: 4, w: -0.85 }
  ].forEach(gs => {
    const g = createGear(gs.t, gs.r, 0.13, gs.mat, gs.sp);
    g.position.set(gs.x, gs.y, gs.z); letterR.add(g); gears.push({ mesh: g, w: gs.w });
  });
  makePeriodCube(3.05);

  const labsGrp = new THREE.Group();
  labsGrp.position.set(-0.35, 0.0, 0.72);
  sculpture.add(labsGrp);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 0.42), chipMat);
  plinth.position.set(1.25, 0.07, 0); labsGrp.add(plinth);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.035, 0.44), glowTubeMat);
  bar.position.set(1.25, 0.145, 0); labsGrp.add(bar);
  function extrudeSimple(pts, holes, d, m) {
    const s = new THREE.Shape();
    pts.forEach((p, i) => i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1])); s.closePath();
    holes.forEach(hp => { const h = new THREE.Path(); hp.forEach((p, i) => i === 0 ? h.moveTo(p[0], p[1]) : h.lineTo(p[0], p[1])); h.closePath(); s.holes.push(h); });
    return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 }), m);
  }
  const mL = extrudeSimple([[0,0],[0.45,0],[0.45,0.16],[0.17,0.16],[0.17,0.78],[0,0.78]], [], 0.24, alumMat); mL.position.set(0.15, 0.16, -0.12); labsGrp.add(mL);
  const mA = extrudeSimple([[0,0],[0.46,0],[0.46,0.56],[0.04,0.56],[0.04,0.42],[0.30,0.42],[0.30,0.34],[0,0.34]], [[[0.14,0.12],[0.30,0.12],[0.30,0.23],[0.14,0.23]]], 0.24, alumMat); mA.position.set(0.72, 0.16, -0.12); labsGrp.add(mA);
  const mB = extrudeSimple([[0,0],[0.46,0],[0.46,0.52],[0.16,0.52],[0.16,0.78],[0,0.78]], [[[0.16,0.13],[0.31,0.13],[0.31,0.39],[0.16,0.39]]], 0.24, alumMat); mB.position.set(1.30, 0.16, -0.12); labsGrp.add(mB);
  const mS = extrudeSimple([[0,0],[0.44,0],[0.44,0.34],[0.15,0.34],[0.15,0.43],[0.44,0.43],[0.44,0.56],[0,0.56],[0,0.22],[0.29,0.22],[0.29,0.13],[0,0.13]], [], 0.24, alumMat); mS.position.set(1.88, 0.16, -0.12); labsGrp.add(mS);

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (w > 0 && h > 0) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  }
  resize(); window.addEventListener('resize', resize);
  let mx = 0, my = 0, cx = 0, cy = 0;
  container.addEventListener('mousemove', e => {
    const r = container.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    my = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  container.addEventListener('mouseleave', () => { mx = 0; my = 0; });
  let lastT = performance.now();
  function animate(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    gears.forEach(g => { g.mesh.rotation.z += g.w * dt; });
    cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
    camera.position.set(baseCam.x + cx * 0.42, baseCam.y - cy * 0.28, baseCam.z);
    camera.lookAt(baseLook);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
