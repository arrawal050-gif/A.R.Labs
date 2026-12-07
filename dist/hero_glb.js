// Interactive 3D GLB Hero Scene (Engineering_Chamber_Main, AR_Mechanical_Logo, PCB_Information_Board)
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

const canvas = document.getElementById('hero-glb-canvas');
const container = document.getElementById('hero-chamber');
const posterEl = document.getElementById('hero-glb-poster');
const loaderOverlay = document.getElementById('hero-glb-loader');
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
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(27.5, 16 / 9, 0.1, 80);
  const baseCam = new THREE.Vector3(0.0, 2.24, 14.15);
  const baseLook = new THREE.Vector3(0.0, 2.24, 0.0);
  camera.position.copy(baseCam);
  camera.lookAt(baseLook);

  scene.add(new THREE.AmbientLight(0xdbeafe, 0.35));
  function addDirLight(pos, tgt, col, inten, shadow) {
    const dl = new THREE.DirectionalLight(col, inten);
    dl.position.set(pos[0], pos[1], pos[2]);
    dl.target.position.set(tgt[0], tgt[1], tgt[2]);
    if (shadow) { dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); dl.shadow.bias = -0.0005; }
    scene.add(dl); scene.add(dl.target);
  }
  addDirLight([0.8, 3.4, 4.8], [1.78, 1.4, 1.45], 0xfffaf2, 2.7, true);
  addDirLight([-1.1, 2.8, 4.8], [-2.05, 2.02, 2.35], 0xfffaf2, 1.9, false);
  addDirLight([-0.2, 2.5, 7.2], [0.0, 2.2, 0.5], 0xf8fafc, 2.0, false);
  const ceilLight = new THREE.PointLight(0xfff5e6, 16.0, 14.0, 1.4); ceilLight.position.set(0.0, 4.2, 2.0); scene.add(ceilLight);
  const floorLight = new THREE.PointLight(0xf1f5f9, 8.5, 12.0, 1.4); floorLight.position.set(0.0, 0.45, 2.4); scene.add(floorLight);
  const amberA = new THREE.PointLight(0xff7722, 8.0, 4.2, 1.5); amberA.position.set(1.05, 1.35, 1.55); scene.add(amberA);
  const amberR = new THREE.PointLight(0xff7722, 9.5, 4.5, 1.5); amberR.position.set(2.45, 1.45, 1.35); scene.add(amberR);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  const loadGlb = (url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));

  const gears = [];
  let boardPivot = null;
  let boardHoverZone = [];
  let exploreMeshes = [];
  let discoverMeshes = [];

  Promise.all([
    loadGlb('assets/models/Engineering_Chamber_Main.glb'),
    loadGlb('assets/models/AR_Mechanical_Logo.glb'),
    loadGlb('assets/models/PCB_Information_Board.glb')
  ]).then(([chamberGltf, arGltf, boardGltf]) => {
    const ch = chamberGltf.scene;
    ch.traverse(o => {
      if (!o.isMesh) return;
      o.receiveShadow = true;
      if (o.name.includes('Rear_Coil_UpperRight_1')) o.position.y = 3.56;
      else if (o.name.includes('Rear_Coil_UpperRight_2')) { o.position.y = 3.56; o.position.x = 3.22; }
      else if (o.name.includes('Rear_IC_Right_Wide') || o.name.includes('Rear_Module_RightVert')) o.position.y = 0.86;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (!m) return;
        if (m.map) { m.map.anisotropy = maxAniso; m.map.needsUpdate = true; }
        if (m.name && m.name.startsWith('Mat_PCB_') && !m.name.includes('Emerald')) {
          m.roughness = 0.46; m.metalness = 0.08;
        }
      });
    });
    scene.add(ch);

    const arRoot = new THREE.Group();
    const arScale = 0.86;
    const arBox = new THREE.Box3().setFromObject(arGltf.scene);
    const arY = -arBox.min.y * arScale + 0.02;
    arRoot.position.set(1.78, arY, 1.48);
    arRoot.rotation.y = THREE.MathUtils.degToRad(-20.0);
    arRoot.scale.setScalar(arScale);
    arRoot.add(arGltf.scene);
    let gIdx = 0;
    arGltf.scene.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true;
      const nm = o.name.toLowerCase();
      if (nm.includes('gear') && !nm.includes('bearing') && !nm.includes('shaft')) {
        gears.push({ mesh: o, speed: (gIdx % 2 === 0 ? 1 : -1) * (0.55 + (gIdx % 3) * 0.22) });
        gIdx++;
      }
    });
    scene.add(arRoot);

    const bdRoot = new THREE.Group();
    bdRoot.position.set(-2.05, 2.02, 2.35);
    bdRoot.rotation.y = THREE.MathUtils.degToRad(12.0);
    bdRoot.scale.setScalar(0.78);
    bdRoot.add(boardGltf.scene);
    boardGltf.scene.traverse(o => {
      if (o.isMesh) {
        o.castShadow = true;
        const n = o.name;
        if (n.includes('Button_Explore_Work')) exploreMeshes.push(o);
        else if (n.includes('Button_Discover_NAAG')) discoverMeshes.push(o);
        if (!n.includes('Cable') && !n.includes('TopMount')) {
          boardHoverZone.push(o);
        }
      }
      if (o.name === 'PCB_Board_Pivot' || (!boardPivot && o.name.toLowerCase().includes('pivot'))) boardPivot = o;
    });
    if (!boardPivot) {
      const swingGroup = new THREE.Group();
      swingGroup.position.set(0, 0.74, 0);
      bdRoot.add(swingGroup);
      const toReparent = [];
      boardGltf.scene.children.forEach(c => {
        if (!c.name.includes('Cable') && !c.name.includes('TopMount')) toReparent.push(c);
      });
      toReparent.forEach(c => { swingGroup.attach(c); });
      boardPivot = swingGroup;
    }
    bdRoot.updateMatrixWorld(true);
    const redCableMat = new THREE.MeshStandardMaterial({ color: 0xa3140d, metalness: 0.78, roughness: 0.28 });
    const steelCapMat = new THREE.MeshStandardMaterial({ color: 0xb0b5bd, metalness: 0.92, roughness: 0.24 });
    ['Left', 'Right'].forEach(side => {
      let cableObj = null;
      boardGltf.scene.traverse(o => { if (o.name.includes('Suspension_Cable_' + side)) cableObj = o; });
      if (!cableObj) return;
      const box = new THREE.Box3().setFromObject(cableObj);
      const cx = (box.min.x + box.max.x) * 0.5, cz = (box.min.z + box.max.z) * 0.5;
      const yTop = box.max.y - 0.03, yCeil = 4.50;
      if (yCeil > yTop + 0.02) {
        const ext = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, yCeil - yTop, 14), redCableMat);
        ext.position.set(cx, (yTop + yCeil) * 0.5, cz); scene.add(ext);
        const anc = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.026, 20), steelCapMat);
        anc.position.set(cx, yCeil - 0.013, cz); scene.add(anc);
      }
    });
    scene.add(bdRoot);
    if (posterEl) { posterEl.style.opacity = '0'; setTimeout(() => { posterEl.style.display = 'none'; }, 450); }
    if (loaderOverlay) { loaderOverlay.style.opacity = '0'; setTimeout(() => { loaderOverlay.style.display = 'none'; }, 350); }
  }).catch(err => {
    console.error('GLB load failed:', err);
    if (loaderOverlay) loaderOverlay.textContent = '3D Scene fallback active';
  });

  const raycaster = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let mx = 0, my = 0, cx = 0, cy = 0, boardHovered = false, swingPhase = 0, swingAng = 0, swingVel = 0;
  function hitBtnGroup(meshes, e) {
    if (raycaster.intersectObjects(meshes, true).length > 0) return true;
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    for (const m of meshes) {
      const b = new THREE.Box3().setFromObject(m);
      const pts = [
        new THREE.Vector3(b.min.x, b.min.y, b.min.z), new THREE.Vector3(b.max.x, b.min.y, b.min.z),
        new THREE.Vector3(b.min.x, b.max.y, b.min.z), new THREE.Vector3(b.max.x, b.max.y, b.max.z)
      ];
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      pts.forEach(v => { v.project(camera); const sx = (v.x * 0.5 + 0.5) * r.width, sy = (-v.y * 0.5 + 0.5) * r.height; minX = Math.min(minX, sx); maxX = Math.max(maxX, sx); minY = Math.min(minY, sy); maxY = Math.max(maxY, sy); });
      if (px >= minX - 6 && px <= maxX + 6 && py >= minY - 6 && py <= maxY + 6) return true;
    }
    return false;
  }
  function updatePointer(e) {
    const r = canvas.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    mx = ptr.x; my = -ptr.y;
  }
  canvas.addEventListener('mousemove', e => {
    updatePointer(e);
    raycaster.setFromCamera(ptr, camera);
    if (hitBtnGroup(exploreMeshes, e) || hitBtnGroup(discoverMeshes, e)) { canvas.style.cursor = 'pointer'; boardHovered = true; return; }
    const hitBoard = raycaster.intersectObjects(boardHoverZone, true);
    const inBoardRegion = ptr.x >= -0.78 && ptr.x <= 0.04 && ptr.y >= -0.62 && ptr.y <= 0.46;
    boardHovered = hitBoard.length > 0 || inBoardRegion;
    canvas.style.cursor = boardHovered ? 'grab' : 'default';
  });
  canvas.addEventListener('mouseleave', () => { mx = 0; my = 0; boardHovered = false; canvas.style.cursor = 'default'; });
  canvas.addEventListener('click', e => {
    updatePointer(e);
    raycaster.setFromCamera(ptr, camera);
    if (hitBtnGroup(exploreMeshes, e)) {
      const wk = document.getElementById('work'); if (wk) wk.scrollIntoView({ behavior: 'smooth' }); return;
    }
    if (hitBtnGroup(discoverMeshes, e)) {
      window.location.href = 'naag.html'; return;
    }
  });

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (w > 0 && h > 0) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  }
  resize(); window.addEventListener('resize', resize);
  let lastT = performance.now();
  function animate(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    gears.forEach(g => { g.mesh.rotation.z += g.speed * dt; });
    if (boardPivot) {
      let targetX = 0;
      if (boardHovered) { swingPhase += dt * 3.8; targetX = Math.sin(swingPhase) * 0.11; }
      const force = (targetX - swingAng) * 0.12;
      swingVel = (swingVel + force) * 0.88;
      swingAng += swingVel;
      boardPivot.rotation.x = swingAng;
      boardPivot.rotation.z = swingAng * 0.22;
    }
    cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
    camera.position.set(baseCam.x + cx * 0.28, baseCam.y - cy * 0.18, baseCam.z);
    camera.lookAt(baseLook);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
