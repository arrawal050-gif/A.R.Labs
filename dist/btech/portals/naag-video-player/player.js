// Generated 100% by Naag (naag_app/build_video_player.ng) — A.R. Labs
(function() {
  if (window.__arLabsNaagPlayerLoaded) return;
  window.__arLabsNaagPlayerLoaded = true;

  var style = document.createElement('style');
  style.id = 'ar-labs-naag-player-styles';
  style.textContent = `
    .naag-vp-overlay {
      position: fixed; inset: 0; z-index: 9999;
      background: rgba(5, 5, 8, 0.95);
      backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; font-family: system-ui, -apple-system, sans-serif;
      opacity: 0; transition: opacity 0.25s ease;
    }
    .naag-vp-overlay.active { opacity: 1; }
    .naag-vp-container {
      width: 100%; max-width: 1000px; aspect-ratio: 16 / 9;
      background: #000; border: 1px solid rgba(255,255,255,0.1);
      border-radius: 16px; overflow: hidden; position: relative;
      display: flex; flex-direction: column;
      box-shadow: 0 24px 60px rgba(0,0,0,0.85), 0 0 36px rgba(46,197,255,0.12);
      user-select: none; -webkit-user-select: none;
    }
    .naag-vp-container:fullscreen { max-width: 100%; border-radius: 0; border: none; }
    .naag-vp-stage { position: relative; flex: 1; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; cursor: pointer; overflow: hidden; }
    .naag-vp-video { width: 100%; height: 100%; object-fit: contain; background: #000; }
    .naag-vp-header {
      position: absolute; top: 0; left: 0; right: 0; z-index: 12;
      padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      background: linear-gradient(to bottom, rgba(0,0,0,0.85), transparent);
      transition: opacity 0.25s ease;
    }
    .naag-vp-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .naag-vp-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .naag-vp-badge {
      font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
      padding: 2px 8px; border-radius: 999px;
      background: rgba(46,197,255,0.16); color: #7dd3fc; border: 1px solid rgba(46,197,255,0.35);
    }
    .naag-vp-naag-tag {
      font-size: 10px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;
      padding: 2px 8px; border-radius: 999px;
      background: rgba(16,185,129,0.16); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.35);
    }
    .naag-vp-title { color: #f8fafc; font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .naag-vp-close {
      width: 38px; height: 38px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.18);
      background: rgba(255,255,255,0.1); color: #fff; font-size: 18px; cursor: pointer;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .naag-vp-close:hover { background: rgba(255,255,255,0.22); }
    .naag-vp-watermark {
      position: absolute; right: 16px; bottom: 78px; z-index: 9;
      pointer-events: none; user-select: none;
      padding: 4px 10px; border-radius: 999px;
      background: rgba(15, 23, 42, 0.55); border: 1px solid rgba(255, 255, 255, 0.14);
      color: rgba(255, 255, 255, 0.72); font-size: 11px; font-weight: 600; letter-spacing: 0.04em;
      backdrop-filter: blur(6px);
    }
    .naag-vp-ripple {
      position: absolute; width: 68px; height: 68px; border-radius: 999px;
      background: rgba(46,197,255,0.22); border: 1px solid rgba(46,197,255,0.5);
      color: #2EC5FF; display: flex; align-items: center; justify-content: center;
      font-size: 24px; pointer-events: none; opacity: 0; transform: scale(0.8); transition: all 0.25s ease; z-index: 8;
    }
    .naag-vp-ripple.show { opacity: 1; transform: scale(1.06); }
    .naag-vp-spinner {
      position: absolute; width: 42px; height: 42px; border-radius: 999px;
      border: 3px solid rgba(255,255,255,0.18); border-top-color: #2EC5FF;
      animation: naagSpin 0.8s linear infinite; z-index: 8; pointer-events: none; display: none;
    }
    .naag-vp-spinner.show { display: block; }
    @keyframes naagSpin { to { transform: rotate(360deg); } }
    .naag-vp-controls {
      position: absolute; bottom: 0; left: 0; right: 0; z-index: 12;
      padding: 20px 18px 14px; display: flex; flex-direction: column; gap: 10px;
      background: linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.55) 65%, transparent);
      transition: opacity 0.25s ease;
    }
    .naag-vp-idle .naag-vp-header, .naag-vp-idle .naag-vp-controls { opacity: 0; pointer-events: none; }
    .naag-vp-scrub {
      position: relative; height: 6px; border-radius: 999px;
      background: rgba(255,255,255,0.2); cursor: pointer; touch-action: none;
    }
    .naag-vp-scrub:hover { height: 8px; }
    .naag-vp-buf { position: absolute; inset: 0 auto 0 0; background: rgba(255,255,255,0.32); border-radius: 999px; width: 0%; }
    .naag-vp-prog { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #2EC5FF, #6366F1); border-radius: 999px; width: 0%; }
    .naag-vp-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
    .naag-vp-left, .naag-vp-right { display: flex; align-items: center; gap: 8px; }
    .naag-vp-btn {
      min-width: 34px; height: 34px; padding: 0 10px; border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.08);
      color: #f8fafc; font-size: 12px; font-weight: 600; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center;
    }
    .naag-vp-btn:hover { background: rgba(46,197,255,0.2); border-color: rgba(46,197,255,0.45); }
    .naag-vp-time { color: #cbd5e1; font-size: 12px; font-variant-numeric: tabular-nums; margin-left: 4px; }
    .naag-vp-vol { width: 68px; accent-color: #2EC5FF; cursor: pointer; }
    .naag-vp-err { position: absolute; inset: 0; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(5,5,8,0.9); color: #f8fafc; z-index: 11; padding: 20px; text-align: center; }
    .naag-vp-err.show { display: flex; }
    @media (max-width: 640px) { .naag-vp-vol { display: none; } .naag-vp-container { border-radius: 12px; } }
  `;
  document.head.appendChild(style);

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    var t = Math.floor(sec), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    var mm = (m < 10 ? '0' : '') + m, ss = (s < 10 ? '0' : '') + s;
    return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
  }

  window.playArLabsNaagVideo = function(opts) {
    opts = opts || {};
    var existing = document.getElementById('naag-vp-overlay');
    if (existing) existing.remove();

    var overlay = document.createElement('div');
    overlay.id = 'naag-vp-overlay';
    overlay.className = 'naag-vp-overlay';
    overlay.oncontextmenu = function(e) { e.preventDefault(); return false; };

    var container = document.createElement('div');
    container.className = 'naag-vp-container';

    var header = document.createElement('div');
    header.className = 'naag-vp-header';
    var titleWrap = document.createElement('div');
    titleWrap.className = 'naag-vp-title-wrap';
    var badges = document.createElement('div');
    badges.className = 'naag-vp-badges';
    var b1 = document.createElement('span'); b1.className = 'naag-vp-naag-tag'; b1.textContent = 'Built with Naag';
    badges.appendChild(b1);
    if (opts.formatBadge) { var b2 = document.createElement('span'); b2.className = 'naag-vp-badge'; b2.textContent = opts.formatBadge; badges.appendChild(b2); }
    var titleEl = document.createElement('div'); titleEl.className = 'naag-vp-title'; titleEl.textContent = opts.title || 'Lecture Video';
    titleWrap.appendChild(badges); titleWrap.appendChild(titleEl);
    var closeBtn = document.createElement('button'); closeBtn.type = 'button'; closeBtn.className = 'naag-vp-close'; closeBtn.textContent = '✕'; closeBtn.setAttribute('aria-label', 'Close player');
    header.appendChild(titleWrap); header.appendChild(closeBtn);

    var stage = document.createElement('div'); stage.className = 'naag-vp-stage';
    var video = document.createElement('video');
    video.className = 'naag-vp-video';
    video.controls = false;
    video.setAttribute('controlsList', 'nodownload noplaybackrate');
    video.disablePictureInPicture = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = '/api/video-stream?unit=' + encodeURIComponent(String(opts.unit || '1'));
    video.oncontextmenu = function(e) { e.preventDefault(); return false; };

    var wm = document.createElement('div'); wm.className = 'naag-vp-watermark'; wm.textContent = 'A.R. Labs';
    var ripple = document.createElement('div'); ripple.className = 'naag-vp-ripple'; ripple.textContent = '▶';
    var spinner = document.createElement('div'); spinner.className = 'naag-vp-spinner show';
    var errBox = document.createElement('div'); errBox.className = 'naag-vp-err';
    errBox.innerHTML = '<div style="font-weight:600;font-size:15px;">Unable to stream lecture</div><div style="font-size:12px;color:#94a3b8;">Please check your connection and retry.</div>';
    var retryBtn = document.createElement('button'); retryBtn.type = 'button'; retryBtn.className = 'naag-vp-btn'; retryBtn.textContent = 'Retry Stream';
    errBox.appendChild(retryBtn);
    stage.appendChild(video); stage.appendChild(wm); stage.appendChild(ripple); stage.appendChild(spinner); stage.appendChild(errBox);

    var controls = document.createElement('div'); controls.className = 'naag-vp-controls';
    var scrub = document.createElement('div'); scrub.className = 'naag-vp-scrub';
    var bufBar = document.createElement('div'); bufBar.className = 'naag-vp-buf';
    var progBar = document.createElement('div'); progBar.className = 'naag-vp-prog';
    scrub.appendChild(bufBar); scrub.appendChild(progBar);

    var row = document.createElement('div'); row.className = 'naag-vp-row';
    var left = document.createElement('div'); left.className = 'naag-vp-left';
    var right = document.createElement('div'); right.className = 'naag-vp-right';
    var playBtn = document.createElement('button'); playBtn.type = 'button'; playBtn.className = 'naag-vp-btn'; playBtn.textContent = '▶';
    var backBtn = document.createElement('button'); backBtn.type = 'button'; backBtn.className = 'naag-vp-btn'; backBtn.textContent = '-10s';
    var fwdBtn = document.createElement('button'); fwdBtn.type = 'button'; fwdBtn.className = 'naag-vp-btn'; fwdBtn.textContent = '+10s';
    var timeEl = document.createElement('span'); timeEl.className = 'naag-vp-time'; timeEl.textContent = '00:00 / 00:00';
    left.appendChild(playBtn); left.appendChild(backBtn); left.appendChild(fwdBtn); left.appendChild(timeEl);

    var muteBtn = document.createElement('button'); muteBtn.type = 'button'; muteBtn.className = 'naag-vp-btn'; muteBtn.textContent = '🔊';
    var volSlider = document.createElement('input'); volSlider.type = 'range'; volSlider.min = '0'; volSlider.max = '1'; volSlider.step = '0.05'; volSlider.value = '1'; volSlider.className = 'naag-vp-vol';
    var rates = [0.75, 1, 1.25, 1.5, 2]; var rateIdx = 1;
    var speedBtn = document.createElement('button'); speedBtn.type = 'button'; speedBtn.className = 'naag-vp-btn'; speedBtn.textContent = '1x';
    var fsBtn = document.createElement('button'); fsBtn.type = 'button'; fsBtn.className = 'naag-vp-btn'; fsBtn.textContent = '⛶';
    right.appendChild(muteBtn); right.appendChild(volSlider); right.appendChild(speedBtn); right.appendChild(fsBtn);

    row.appendChild(left); row.appendChild(right);
    controls.appendChild(scrub); controls.appendChild(row);
    container.appendChild(header); container.appendChild(stage); container.appendChild(controls);
    overlay.appendChild(container);
    document.body.appendChild(overlay);
    requestAnimationFrame(function() { overlay.classList.add('active'); });

    var idleTimer = null;
    function wake() {
      container.classList.remove('naag-vp-idle');
      if (idleTimer) clearTimeout(idleTimer);
      if (!video.paused) { idleTimer = setTimeout(function() { container.classList.add('naag-vp-idle'); }, 2600); }
    }
    function showRipple(sym) {
      ripple.textContent = sym; ripple.classList.add('show');
      setTimeout(function() { ripple.classList.remove('show'); }, 320);
    }
    function togglePlay() {
      wake();
      if (video.paused) { video.play().catch(function(){}); showRipple('▶'); } else { video.pause(); showRipple('❚❚'); }
    }

    stage.addEventListener('click', togglePlay);
    playBtn.addEventListener('click', function(e) { e.stopPropagation(); togglePlay(); });
    backBtn.addEventListener('click', function(e) { e.stopPropagation(); video.currentTime = Math.max(0, video.currentTime - 10); wake(); });
    fwdBtn.addEventListener('click', function(e) { e.stopPropagation(); video.currentTime = Math.min(video.duration || 0, video.currentTime + 10); wake(); });
    muteBtn.addEventListener('click', function(e) { e.stopPropagation(); video.muted = !video.muted; muteBtn.textContent = video.muted ? '🔇' : '🔊'; });
    volSlider.addEventListener('input', function(e) { video.volume = parseFloat(e.target.value); video.muted = video.volume === 0; muteBtn.textContent = video.muted ? '🔇' : '🔊'; });
    speedBtn.addEventListener('click', function(e) { e.stopPropagation(); rateIdx = (rateIdx + 1) % rates.length; video.playbackRate = rates[rateIdx]; speedBtn.textContent = rates[rateIdx] + 'x'; });
    fsBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!document.fullscreenElement) { container.requestFullscreen && container.requestFullscreen().catch(function(){}); }
      else { document.exitFullscreen && document.exitFullscreen(); }
    });
    retryBtn.addEventListener('click', function(e) { e.stopPropagation(); errBox.classList.remove('show'); spinner.classList.add('show'); video.load(); video.play().catch(function(){}); });

    function scrubTo(clientX) {
      var rect = scrub.getBoundingClientRect();
      var pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      if (isFinite(video.duration) && video.duration > 0) video.currentTime = pct * video.duration;
    }
    var dragging = false;
    scrub.addEventListener('pointerdown', function(e) { e.stopPropagation(); dragging = true; scrubTo(e.clientX); });
    window.addEventListener('pointermove', function(e) { if (dragging) scrubTo(e.clientX); });
    window.addEventListener('pointerup', function() { dragging = false; });

    video.addEventListener('play', function() { playBtn.textContent = '❚❚'; wake(); });
    video.addEventListener('pause', function() { playBtn.textContent = '▶'; container.classList.remove('naag-vp-idle'); });
    video.addEventListener('waiting', function() { spinner.classList.add('show'); });
    video.addEventListener('canplay', function() { spinner.classList.remove('show'); errBox.classList.remove('show'); });
    video.addEventListener('error', function() { spinner.classList.remove('show'); errBox.classList.add('show'); });
    video.addEventListener('timeupdate', function() {
      var d = video.duration || 0, c = video.currentTime || 0;
      progBar.style.width = (d > 0 ? (c / d) * 100 : 0) + '%';
      timeEl.textContent = fmtTime(c) + ' / ' + fmtTime(d);
    });
    video.addEventListener('progress', function() {
      if (video.buffered.length > 0 && video.duration > 0) {
        var end = video.buffered.end(video.buffered.length - 1);
        bufBar.style.width = Math.min(100, (end / video.duration) * 100) + '%';
      }
    });
    container.addEventListener('mousemove', wake);
    container.addEventListener('touchstart', wake, { passive: true });

    function closePlayer() {
      if (idleTimer) clearTimeout(idleTimer);
      window.removeEventListener('keydown', onKey);
      if (document.fullscreenElement) { document.exitFullscreen && document.exitFullscreen(); }
      video.pause(); video.removeAttribute('src'); video.load();
      overlay.remove();
      if (typeof opts.onClose === 'function') opts.onClose();
    }
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S' || e.key === 'u' || e.key === 'U')) { e.preventDefault(); return; }
      if (e.key === 'Escape') closePlayer();
      else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
      else if (e.key === 'ArrowLeft') video.currentTime = Math.max(0, video.currentTime - 10);
      else if (e.key === 'ArrowRight') video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
      else if (e.key === 'm' || e.key === 'M') { video.muted = !video.muted; muteBtn.textContent = video.muted ? '🔇' : '🔊'; }
      else if (e.key === 'f' || e.key === 'F') fsBtn.click();
    }
    window.addEventListener('keydown', onKey);
    closeBtn.addEventListener('click', function(e) { e.stopPropagation(); closePlayer(); });
    overlay.addEventListener('click', function(e) { if (e.target === overlay) closePlayer(); });
    video.play().catch(function(){});
  };
})();
