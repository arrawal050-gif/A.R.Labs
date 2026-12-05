// Interactive 3D Perspective Parallax for A.R. Labs Industrial Monogram
(function () {
  const wrap = document.querySelector('.ind-sculpture-wrap');
  const img = document.getElementById('ar-sculpture-img');
  if (!wrap || !img) return;
  wrap.addEventListener('mousemove', e => {
    const r = wrap.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    img.style.transform = `scale(1.05) rotateY(${(x * 10).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
  }, { passive: true });
  wrap.addEventListener('mouseleave', () => {
    img.style.transform = 'scale(1) rotateY(0deg) rotateX(0deg)';
  });
})();
