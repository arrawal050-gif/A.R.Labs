// Interactive 3D Kinetic 'A.R.' Monogram with Interlocking Gears & Signal Orange Conduits
(function () {
  const canvas = document.getElementById('ar-sculpture-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mx = 0, my = 0, tx = 0, ty = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = Math.max(280, rect.width);
    h = Math.max(300, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  canvas.parentElement.addEventListener('mousemove', e => {
    const r = canvas.parentElement.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  canvas.parentElement.addEventListener('mouseleave', () => { tx = 0; ty = 0; });

  function drawGear(cx, cy, radius, teeth, angle, color, lw) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = (i % 2 === 0) ? radius : radius * 0.82;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  let t = 0;
  function render() {
    t += 0.016;
    mx += (tx - mx) * 0.07;
    my += (ty - my) * 0.07;
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5 + mx * 16;
    const cy = h * 0.48 + my * 12;

    // PCB blueprint traces
    ctx.strokeStyle = 'rgba(52, 87, 241, 0.25)';
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      const y = cy + i * 38;
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(cx - 80 + Math.abs(i) * 14, y);
      ctx.lineTo(cx - 50 + Math.abs(i) * 14, y + (i > 0 ? -18 : 18));
      ctx.lineTo(w - 20, y + (i > 0 ? -18 : 18));
      ctx.stroke();
    }

    // Interlocking mechanical gears inside monogram
    drawGear(cx - 48, cy - 12, 46, 12, t * 0.6, 'rgba(243, 239, 234, 0.24)', 1.5);
    drawGear(cx + 38, cy + 20, 34, 10, -t * 0.85, 'rgba(255, 77, 28, 0.48)', 1.8);
    drawGear(cx + 68, cy - 42, 24, 8, t * 1.1, 'rgba(52, 87, 241, 0.45)', 1.5);

    // Glowing Signal Orange copper pulse ring
    ctx.beginPath();
    ctx.arc(cx, cy, 124, t, t + Math.PI * 1.25);
    ctx.strokeStyle = 'rgba(255, 77, 28, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 3D Layered Architectural 'A.R.' Monogram
    const depth = 6;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 112px Syne, Space Grotesk, sans-serif';
    for (let d = depth; d >= 1; d--) {
      ctx.fillStyle = 'rgba(42, 45, 52, 0.65)';
      ctx.fillText('A.R.', cx - mx * d * 2.2 + d * 1.5, cy - my * d * 2.2 + d * 1.5);
    }
    const g = ctx.createLinearGradient(cx - 110, cy - 60, cx + 110, cy + 60);
    g.addColorStop(0, 'rgba(243, 239, 234, 0.94)');
    g.addColorStop(0.55, 'rgba(200, 204, 212, 0.86)');
    g.addColorStop(1, 'rgba(255, 77, 28, 0.92)');
    ctx.fillStyle = g;
    ctx.fillText('A.R.', cx, cy);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.strokeText('A.R.', cx, cy);

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
})();
