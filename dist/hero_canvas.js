// Interactive 3D Kinetic Node Pipeline & Luminous Fluid Light-Ribbon Shader
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mx = 0.5, my = 0.45, tx = 0.5, ty = 0.45, scrollY = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(380, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', e => {
    tx = e.clientX / Math.max(1, window.innerWidth);
    ty = e.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });
  window.addEventListener('scroll', () => { scrollY = window.scrollY || 0; }, { passive: true });

  const nodes = [];
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    nodes.push({
      x: Math.cos(angle) * (120 + (i % 3) * 48),
      y: Math.sin(angle * 1.3) * 90 + ((i % 2 === 0 ? -1 : 1) * 35),
      z: Math.sin(angle) * 110,
      r: 3 + (i % 3) * 1.5
    });
  }

  let t = 0;
  function frame() {
    t += 0.012;
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Luminous fluid light-ribbon waves
    const ribbons = [
      { c1: 'rgba(243, 213, 165, 0.24)', c2: 'rgba(56, 189, 248, 0.22)', amp: 52, freq: 0.0042, speed: 1.0, yOff: 0.48 },
      { c1: 'rgba(56, 189, 248, 0.22)', c2: 'rgba(167, 139, 250, 0.24)', amp: 68, freq: 0.0033, speed: -0.8, yOff: 0.56 },
      { c1: 'rgba(167, 139, 250, 0.16)', c2: 'rgba(243, 213, 165, 0.18)', amp: 38, freq: 0.0055, speed: 1.3, yOff: 0.42 }
    ];
    ribbons.forEach((rb, idx) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, rb.c1);
      grad.addColorStop(1, rb.c2);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2 - idx * 0.35;
      ctx.beginPath();
      const baseY = h * rb.yOff + (my - 0.5) * 40 - scrollY * 0.08;
      for (let x = 0; x <= w; x += 18) {
        const y = baseY + Math.sin(x * rb.freq + t * rb.speed + idx) * rb.amp * Math.cos(t * 0.4 + x * 0.001);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // 2. Interactive 3D architectural node pipeline on right-hand stage
    const cx = w < 880 ? w * 0.52 : w * 0.75;
    const cy = h * 0.48 - scrollY * 0.06;
    const rotY = t * 0.55 + (mx - 0.5) * 1.1;
    const rotX = 0.35 + (my - 0.5) * 0.7;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    const proj = nodes.map(n => {
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const y2 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const scale = 420 / (420 + z2 + 120);
      return { sx: cx + x1 * scale, sy: cy + y2 * scale, s: scale, r: n.r * scale, z: z2 };
    });

    for (let i = 0; i < proj.length; i++) {
      const a = proj[i], b = proj[(i + 1) % proj.length], c = proj[(i + 5) % proj.length];
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy); ctx.stroke();
      ctx.strokeStyle = 'rgba(243, 213, 165, 0.13)';
      ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(c.sx, c.sy); ctx.stroke();
    }

    proj.forEach((p, idx) => {
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, Math.max(1.8, p.r), 0, Math.PI * 2);
      ctx.fillStyle = idx % 3 === 0 ? 'rgba(243, 213, 165, 0.85)' : (idx % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(167, 139, 250, 0.85)');
      ctx.fill();
    });

    ctx.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
