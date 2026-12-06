// Industrial CGI 3D PCB Chamber & Optical-Glass A.R. Labs Mechanical Sculpture
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';
import { FontLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/geometries/TextGeometry.js';

const canvas = document.getElementById('hero-chamber-canvas');
const container = document.getElementById('hero-shadowbox');
if (canvas && container) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0c0f);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.025).texture;
  scene.environmentIntensity = 0.92;

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 60);
  const baseCam = new THREE.Vector3(-0.35, 0.3, 8.9);
  const baseLook = new THREE.Vector3(0.55, -0.15, -1.1);
  camera.position.copy(baseCam);
  camera.lookAt(baseLook);

  scene.add(new THREE.AmbientLight(0xe2e8f0, 0.22));
  const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.5);
  keyLight.position.set(3.8, 6.8, 5.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.45);
  rimLight.position.set(-6.5, 3.2, 2.5);
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  function createPcbMaps(w, h, seed) {
    const colC = document.createElement('canvas'); colC.width = w; colC.height = h;
    const rghC = document.createElement('canvas'); rghC.width = w; rghC.height = h;
    const c = colC.getContext('2d'), r = rghC.getContext('2d');
    c.fillStyle = '#0f1114'; c.fillRect(0, 0, w, h);
    r.fillStyle = '#d4d4d4'; r.fillRect(0, 0, w, h);
    let s = seed;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    c.strokeStyle = 'rgba(255,255,255,0.03)'; c.lineWidth = 1;
    for (let x = 0; x < w; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    const buses = Math.floor(w / 38);
    for (let i = 0; i < buses; i++) {
      let px = Math.floor(rnd() * (w / 16)) * 16, py = Math.floor(rnd() * (h / 16)) * 16;
      const lw = rnd() > 0.72 ? 3.5 : 2;
      c.strokeStyle = rnd() > 0.35 ? '#c67d34' : '#e0ad5c'; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
      r.strokeStyle = '#323232'; r.lineWidth = lw;
      c.beginPath(); c.moveTo(px, py); r.beginPath(); r.moveTo(px, py);
      const segs = 4 + Math.floor(rnd() * 5);
      for (let g = 0; g < segs; g++) {
        const dir = Math.floor(rnd() * 4), len = (2 + Math.floor(rnd() * 6)) * 18;
        if (dir === 0) px += len; else if (dir === 1) py += len;
        else if (dir === 2) { px += len * 0.7; py += len * 0.7; } else { px -= len * 0.7; py += len * 0.7; }
        c.lineTo(px, py); r.lineTo(px, py);
      }
      c.stroke(); r.stroke();
      c.fillStyle = '#eab308'; c.beginPath(); c.arc(px, py, 4.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#090a0c'; c.beginPath(); c.arc(px, py, 1.8, 0, Math.PI * 2); c.fill();
      r.fillStyle = '#242424'; r.beginPath(); r.arc(px, py, 4.5, 0, Math.PI * 2); r.fill();
    }
    c.fillStyle = 'rgba(241,245,249,0.52)'; c.font = 'bold 12px monospace';
    const tags = ['U1','R14','C22','L3','Y1','GND','VCC_5V','CLK_24M','SPI_SCK','J2'];
    for (let t = 0; t < 30; t++) { c.fillText(tags[t % tags.length], rnd() * (w - 80) + 20, rnd() * (h - 30) + 20); }
    const map = new THREE.CanvasTexture(colC); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = maxAniso;
    const roughMap = new THREE.CanvasTexture(rghC); roughMap.anisotropy = maxAniso;
    return { map, roughMap };
  }

  const chamber = new THREE.Group(); scene.add(chamber);
  const backM = createPcbMaps(2048, 1024, 101), floorM = createPcbMaps(2048, 1024, 202), wallM = createPcbMaps(1024, 1024, 303);
  function pcbMat(m) { return new THREE.MeshStandardMaterial({ map: m.map, roughnessMap: m.roughMap, roughness: 0.85, metalness: 0.34 }); }
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 9.4), pcbMat(backM)); backPlane.position.set(0, 0.4, -4.6); backPlane.receiveShadow = true; chamber.add(backPlane);
  const floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 10.5), pcbMat(floorM)); floorPlane.rotation.x = -Math.PI / 2; floorPlane.position.set(0, -3.55, 0.2); floorPlane.receiveShadow = true; chamber.add(floorPlane);
  const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 10.5), pcbMat(floorM)); ceilPlane.rotation.x = Math.PI / 2; ceilPlane.position.set(0, 4.45, 0.2); chamber.add(ceilPlane);
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.4), pcbMat(wallM)); leftWall.rotation.y = Math.PI / 2; leftWall.position.set(-8.4, 0.4, 0.2); chamber.add(leftWall);
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 9.4), pcbMat(wallM)); rightWall.rotation.y = -Math.PI / 2; rightWall.position.set(8.4, 0.4, 0.2); chamber.add(rightWall);

  const alumMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, metalness: 0.94, roughness: 0.2 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.28 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97736, metalness: 0.93, roughness: 0.16 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.9, roughness: 0.22 });
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x16181d, metalness: 0.15, roughness: 0.52 });
  const resBodyMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa0, roughness: 0.42, metalness: 0.05 });
  const ledColors = [0xef4444, 0x22c55e, 0xeab308, 0xf97316];
  const bandColors = [0xb91c1c, 0x0284c7, 0x16a34a, 0xd97706];

  function makeResistor(idx) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 16), resBodyMat); body.rotation.z = Math.PI / 2; g.add(body);
    for (let b = 0; b < 3; b++) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.089, 0.089, 0.032, 16), new THREE.MeshStandardMaterial({ color: bandColors[(idx + b) % bandColors.length], roughness: 0.35 }));
      band.rotation.z = Math.PI / 2; band.position.x = -0.09 + b * 0.085; g.add(band);
    }
    const leadL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 8), alumMat); leadL.rotation.z = Math.PI / 2; leadL.position.x = -0.26; g.add(leadL);
    const leadR = leadL.clone(); leadR.position.x = 0.26; g.add(leadR); return g;
  }
  function makeCoil(scale = 1) {
    const g = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.18 * scale, 0.036 * scale, 12, 24), copperMat);
      t.position.x = (i - 3.5) * 0.062 * scale; t.rotation.y = Math.PI / 2; g.add(t);
    }
    return g;
  }
  function makeCap(h) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, h, 24), chipMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 24), alumMat); cap.position.y = h * 0.5 + 0.01; g.add(body, cap); return g;
  }
  function makeCrystal() {
    const g = new THREE.Group();
    const can = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.2), alumMat); can.position.y = 0.09; g.add(can);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.03, 0.24), darkSteelMat); base.position.y = 0.015; g.add(base); return g;
  }
  function makeChip(w, d) {
    const g = new THREE.Group(); const pkg = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), chipMat); pkg.castShadow = true; g.add(pkg);
    const pins = Math.max(3, Math.floor(w / 0.14));
    for (let i = 0; i < pins; i++) {
      const px = -w * 0.42 + (i / (pins - 1 || 1)) * w * 0.84;
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.14), alumMat); p1.position.set(px, -0.04, d * 0.5 + 0.05); g.add(p1);
      const p2 = p1.clone(); p2.position.z = -d * 0.5 - 0.05; g.add(p2);
    }
    return g;
  }
  function makeLed(ci, s = 1) {
    const col = ledColors[ci % ledColors.length];
    const lm = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4, roughness: 0.18, metalness: 0.1 });
    const g = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 16, 12), lm); dome.position.y = 0.09 * s;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.12 * s, 0.08 * s, 16), lm); g.add(dome, base); return g;
  }

  let cs = 42; function cr() { cs = (cs * 1664525 + 1013904223) >>> 0; return cs / 4294967296; }
  for (let i = 0; i < 15; i++) {
    const x = -7.0 + i * 1.0, z = -3.6 + cr() * 4.2;
    if (x > -0.6 && x < 6.4 && z > -2.4 && z < 0.9) continue;
    const r = makeResistor(i); r.position.set(x, -3.44, z); r.rotation.y = cr() > 0.5 ? 0 : Math.PI / 2; chamber.add(r);
  }
  [[-5.8,-0.8],[-3.8,-2.2],[-0.8,-1.5],[-2.1,-3.1],[6.6,-0.7]].forEach((p, idx) => {
    const ch = makeChip(0.78 + (idx % 2) * 0.4, 0.55); ch.position.set(p[0], -3.48, p[1]); chamber.add(ch);
  });
  [[-4.4,-2.4],[-1.5,-1.8],[6.2,-2.1]].forEach(p => { const crx = makeCrystal(); crx.position.set(p[0], -3.55, p[1]); chamber.add(crx); });
  [[-6.3,0.4],[-1.4,-2.9],[6.7,-2.7]].forEach(p => { const co = makeCoil(); co.position.set(p[0], -3.35, p[1]); chamber.add(co); });
  [[-4.9,-0.6],[-3.2,-1.1],[-1.4,-0.8],[-2.5,-2.4]].forEach((p, i) => { const ld = makeLed(i); ld.position.set(p[0], -3.5, p[1]); chamber.add(ld); });
  [[-7.2,-2.2],[7.3,-1.4],[-7.1,0.5]].forEach(p => { const cp = makeCap(0.65); cp.position.set(p[0], -3.22, p[1]); chamber.add(cp); });
  for (let i = 0; i < 12; i++) {
    const r = makeResistor(i + 2); r.rotation.x = Math.PI / 2; r.position.set(-6.5 + i * 1.2, 2.2 + (i % 3) * 0.65, -4.48); chamber.add(r);
  }
  [[-3.6,2.8],[0.4,2.6],[4.5,3.1]].forEach(p => { const co = makeCoil(); co.rotation.x = Math.PI / 2; co.position.set(p[0], p[1], -4.42); chamber.add(co); });
  [[-2.2,2.7],[-1.6,2.7],[-1.0,2.7],[-0.4,2.7]].forEach((p, i) => { const ld = makeLed(i); ld.rotation.x = Math.PI / 2; ld.position.set(p[0], p[1], -4.5); chamber.add(ld); });
  for (let i = 0; i < 6; i++) {
    const rl = makeResistor(i); rl.rotation.z = Math.PI / 2; rl.position.set(-8.28, -1.5 + i * 0.8, -3.2 + (i % 2) * 1.4); chamber.add(rl);
    const rr = makeResistor(i + 1); rr.rotation.z = Math.PI / 2; rr.position.set(8.28, -1.4 + i * 0.8, -3.0 + (i % 2) * 1.5); chamber.add(rr);
    const lc = makeLed(i); lc.rotation.x = Math.PI; lc.position.set(-6.2 + i * 1.8, 4.4, -2.5 + (i % 2) * 1.2); chamber.add(lc);
  }

  function createGear(teeth, radius, thick, mat, spokes) {
    const g = new THREE.Group(), shape = new THREE.Shape(), innerR = radius * 0.83, outerR = radius, step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step, a1 = a0 + step * 0.2, a2 = a0 + step * 0.32, a3 = a0 + step * 0.62, a4 = a0 + step * 0.74;
      if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR); else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR); shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR); shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
    }
    shape.closePath();
    const cutout = new THREE.Path(); cutout.absarc(0, 0, radius * 0.56, 0, Math.PI * 2, true); shape.holes.push(cutout);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3 }), mat);
    rim.geometry.center(); g.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, thick * 1.35, 20), alumMat); hub.rotation.x = Math.PI / 2; g.add(hub);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, thick * 1.9, 14), copperMat); axle.rotation.x = Math.PI / 2; g.add(axle);
    for (let s = 0; s < spokes; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.58, radius * 0.11, thick * 0.72), mat);
      sp.rotation.z = (s * Math.PI) / spokes; sp.position.set(Math.cos(sp.rotation.z) * radius * 0.35, Math.sin(sp.rotation.z) * radius * 0.35, 0); g.add(sp);
    }
    return g;
  }
  function createBearing(r) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.18, 12, 24), alumMat));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, r * 0.14, 10, 20), darkSteelMat));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 10, 10), alumMat);
      b.position.set(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, 0); g.add(b);
    }
    return g;
  }
  function createSpring(r, h, turns) {
    const pts = [];
    for (let i = 0; i <= turns * 16; i++) { const t = i / (turns * 16), a = t * turns * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, (t - 0.5) * h, Math.sin(a) * r)); }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 16, r * 0.16, 8, false), alumMat);
  }
  function createMicroPcb(w, h) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), new THREE.MeshStandardMaterial({ color: 0x0b532c, roughness: 0.4 })));
    const ic = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, w * 0.55, 0.07), chipMat); ic.position.z = 0.03; g.add(ic);
    const smd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.04), new THREE.MeshStandardMaterial({ color: 0xff6b2b, emissive: 0xff4d1c, emissiveIntensity: 1.5 }));
    smd.position.set(0, h * 0.34, 0.035); g.add(smd); return g;
  }

  const sculpture = new THREE.Group();
  sculpture.position.set(1.65, -3.55, -0.85);
  sculpture.rotation.set(0, -0.45, 0.045);
  scene.add(sculpture);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f9ff, transmission: 0.91, opacity: 1, transparent: true,
    ior: 1.52, thickness: 1.1, attenuationColor: new THREE.Color(0xdbeafe), attenuationDistance: 4.0,
    roughness: 0.035, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.95
  });
  const orangeLedMat = new THREE.MeshStandardMaterial({ color: 0xff7a2f, emissive: 0xff5a1f, emissiveIntensity: 1.6, roughness: 0.2 });

  function buildSolidGlassLetter(outerPts, holePtsList, depth) {
    const grp = new THREE.Group();
    const shape = new THREE.Shape();
    outerPts.forEach((p, i) => i === 0 ? shape.moveTo(p[0], p[1]) : shape.lineTo(p[0], p[1])); shape.closePath();
    holePtsList.forEach(hp => { const h = new THREE.Path(); hp.forEach((p, i) => i === 0 ? h.moveTo(p[0], p[1]) : h.lineTo(p[0], p[1])); h.closePath(); shape.holes.push(h); });
    const glassGeo = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.035, bevelSegments: 4 });
    glassGeo.translate(0, 0, -depth * 0.5);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat); glassMesh.castShadow = true; grp.add(glassMesh);
    function addFrameBezel(pts) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        if (len < 0.01) continue;
        const ang = Math.atan2(dy, dx), mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
        const frontRail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.07, 0.085, 0.12), alumMat);
        frontRail.position.set(mx, my, depth * 0.5 - 0.02); frontRail.rotation.z = ang; grp.add(frontRail);
        const backRail = frontRail.clone(); backRail.position.z = -depth * 0.5 + 0.02; grp.add(backRail);
      }
    }
    addFrameBezel(outerPts); holePtsList.forEach(addFrameBezel);
    return grp;
  }

  const aOuter = [[-1.5,0],[-0.88,0],[-0.56,1.15],[0.56,1.15],[0.88,0],[1.5,0],[0.38,4.0],[-0.38,4.0]];
  const aHole = [[-0.38,1.7],[0.38,1.7],[0,3.15]];
  const letterA = buildSolidGlassLetter(aOuter, [aHole], 0.9);
  letterA.position.set(-1.65, 0, 0); sculpture.add(letterA);
  const aLight = new THREE.PointLight(0xff7722, 2.2, 3.8); aLight.position.set(0, 2.4, 0.05); letterA.add(aLight);
  const pcbAL = createMicroPcb(0.24, 1.35); pcbAL.position.set(-0.92, 0.85, 0); pcbAL.rotation.z = -0.3; letterA.add(pcbAL);
  const pcbAR = createMicroPcb(0.24, 1.35); pcbAR.position.set(0.92, 0.85, 0); pcbAR.rotation.z = 0.3; letterA.add(pcbAR);
  const spA1 = createSpring(0.08, 0.72, 7); spA1.position.set(-0.62, 2.05, 0.08); spA1.rotation.z = -0.32; letterA.add(spA1);
  const spA2 = createSpring(0.08, 0.72, 7); spA2.position.set(0.62, 2.05, -0.06); spA2.rotation.z = 0.32; letterA.add(spA2);
  const gears = [];
  [
    { t: 18, r: 0.44, x: 0.0, y: 3.45, z: 0.05, mat: alumMat, sp: 6, w: 0.52 },
    { t: 14, r: 0.33, x: -0.35, y: 2.75, z: -0.05, mat: copperMat, sp: 5, w: -0.70 },
    { t: 14, r: 0.33, x: 0.35, y: 2.75, z: 0.04, mat: brassMat, sp: 5, w: -0.70 },
    { t: 12, r: 0.27, x: -0.58, y: 2.18, z: 0.06, mat: alumMat, sp: 4, w: 0.86 },
    { t: 12, r: 0.27, x: 0.58, y: 2.18, z: -0.04, mat: copperMat, sp: 4, w: 0.86 },
    { t: 10, r: 0.22, x: 0.0, y: 1.42, z: 0.0, mat: brassMat, sp: 4, w: -1.08 }
  ].forEach(gs => {
    const g = createGear(gs.t, gs.r, 0.14, gs.mat, gs.sp); g.position.set(gs.x, gs.y, gs.z); letterA.add(g);
    const br = createBearing(gs.r * 0.38); br.position.set(gs.x, gs.y, gs.z + 0.1); letterA.add(br);
    gears.push({ mesh: g, w: gs.w });
  });

  function makePeriodCube(x) {
    const p = buildSolidGlassLetter([[-0.24,0],[0.24,0],[0.24,0.48],[-0.24,0.48]], [], 0.68);
    const core = makeCoil(0.55); core.position.set(0, 0.24, 0); p.add(core);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), orangeLedMat); led.position.set(0, 0.24, 0.14); p.add(led);
    p.position.set(x, 0, 0.04); sculpture.add(p);
  }
  makePeriodCube(-0.08);

  const rOuter = [[-1.1,0],[-0.5,0],[-0.5,1.68],[0.02,1.68],[0.65,0],[1.28,0],[0.52,1.78],[0.95,2.12],[1.14,2.6],[1.14,3.25],[0.88,3.75],[0.32,4.0],[-1.1,4.0]];
  const rHole = [[-0.5,2.28],[0.3,2.28],[0.58,2.52],[0.58,3.18],[0.3,3.44],[-0.5,3.44]];
  const letterR = buildSolidGlassLetter(rOuter, [rHole], 0.9);
  letterR.position.set(1.38, 0, 0); sculpture.add(letterR);
  const rLight = new THREE.PointLight(0xff7722, 2.2, 4.0); rLight.position.set(0.05, 2.1, 0.1); letterR.add(rLight);
  const pcbR1 = createMicroPcb(0.28, 1.3); pcbR1.position.set(-0.8, 0.85, 0); letterR.add(pcbR1);
  const coilR1 = makeCoil(0.75); coilR1.rotation.z = Math.PI / 2; coilR1.position.set(-0.8, 3.35, 0); letterR.add(coilR1);
  const coilR2 = makeCoil(0.65); coilR2.rotation.z = -0.35; coilR2.position.set(0.62, 0.72, 0); letterR.add(coilR2);
  const spR = createSpring(0.08, 0.85, 8); spR.position.set(0.84, 2.85, 0); letterR.add(spR);
  [
    { t: 16, r: 0.33, x: -0.8, y: 2.45, z: 0.05, mat: alumMat, sp: 5, w: 0.60 },
    { t: 12, r: 0.25, x: -0.8, y: 1.88, z: -0.05, mat: brassMat, sp: 4, w: -0.78 },
    { t: 14, r: 0.29, x: 0.22, y: 3.72, z: 0.03, mat: copperMat, sp: 5, w: 0.68 },
    { t: 12, r: 0.24, x: 0.28, y: 1.98, z: -0.03, mat: alumMat, sp: 4, w: -0.84 }
  ].forEach(gs => {
    const g = createGear(gs.t, gs.r, 0.13, gs.mat, gs.sp); g.position.set(gs.x, gs.y, gs.z); letterR.add(g);
    const br = createBearing(gs.r * 0.38); br.position.set(gs.x, gs.y, gs.z + 0.09); letterR.add(br);
    gears.push({ mesh: g, w: gs.w });
  });
  makePeriodCube(2.86);

  const labsHolder = new THREE.Group();
  labsHolder.position.set(3.25, 0, 0);
  sculpture.add(labsHolder);
  const fontLoader = new FontLoader();
  fontLoader.load('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json', font => {
    const tGeo = new TextGeometry('Labs', { font: font, size: 0.92, depth: 0.36, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.025, bevelSegments: 3 });
    const tMesh = new THREE.Mesh(tGeo, alumMat); tMesh.castShadow = true; labsHolder.add(tMesh);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.045, 0.38), copperMat); trim.position.set(1.32, -0.02, 0.18); labsHolder.add(trim);
  });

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
    camera.position.set(baseCam.x + cx * 0.4, baseCam.y - cy * 0.25, baseCam.z);
    camera.lookAt(baseLook);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
