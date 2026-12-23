/* ==========================================================================
   AARAV — MOBILE-FIRST BIRTHDAY INVITATION ENGINE
   Cuts first 1.0s of opening video · Clean surprise flow · Touch-ready
   ========================================================================== */

(function () {
  'use strict';

  const VIDEO_START_OFFSET = 0.5; // Trim first 0.5s at the beginning only
  const TARGET_EVENT_MS = new Date('2028-12-18T18:30:00+05:30').getTime();

  const reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GOLD = ['#fff8d8', '#f5da8c', '#d8ae4e', '#ffffff'];
  const CONFETTI = ['#f5da8c', '#d8ae4e', '#fffdf8', '#9fd2f7', '#6eb1e0', '#d8eefc'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ------------------------------------------------------------------------
     1. SUBTLE HIGH-DPI GOLDEN SPARKLE CANVAS
     ------------------------------------------------------------------------ */
  const fxCanvas = document.getElementById('fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  let fxW = 0;
  let fxH = 0;
  let particles = [];
  let flash = 0;
  let rafId = null;

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxW = window.innerWidth;
    fxH = window.innerHeight;
    fxCanvas.width = Math.floor(fxW * dpr);
    fxCanvas.height = Math.floor(fxH * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener('resize', resizeFx, { passive: true });

  function drawStar(ctx, x, y, rOuter, rInner, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * rOuter, Math.sin(a) * rOuter);
      const b = a + Math.PI / 4;
      ctx.lineTo(Math.cos(b) * rInner, Math.sin(b) * rInner);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function startLoop() {
    if (rafId) return;
    let last = performance.now();

    function frame(now) {
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;
      fxCtx.clearRect(0, 0, fxW, fxH);

      if (flash > 0.005) {
        const g = fxCtx.createRadialGradient(fxW * 0.5, fxH * 0.5, 0, fxW * 0.5, fxH * 0.5, Math.max(fxW, fxH) * 0.65);
        g.addColorStop(0, `rgba(255, 250, 224, ${flash * 0.7})`);
        g.addColorStop(0.5, `rgba(247, 220, 145, ${flash * 0.34})`);
        g.addColorStop(1, 'rgba(212, 236, 253, 0)');
        fxCtx.fillStyle = g;
        fxCtx.fillRect(0, 0, fxW, fxH);
        flash *= Math.pow(0.9, dt);
      } else {
        flash = 0;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;

        const t = p.life / p.maxLife;
        const alpha = t < 0.12 ? t / 0.12 : Math.pow(1 - (t - 0.12) / 0.88, 1.4);

        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, Math.min(1, alpha * p.opacity));
        if (p.kind === 'confetti') {
          fxCtx.translate(p.x, p.y);
          fxCtx.rotate(p.rot);
          fxCtx.scale(1, Math.cos(p.life * 0.2 + (p.seed || 0)));
          fxCtx.fillStyle = p.color;
          fxCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        } else {
          fxCtx.fillStyle = p.color;
          fxCtx.shadowColor = 'rgba(246, 212, 118, 0.75)';
          fxCtx.shadowBlur = p.size * 1.1;
          drawStar(fxCtx, p.x, p.y, p.size, p.size * 0.28, p.rot);
        }
        fxCtx.restore();
      }

      if (particles.length > 0 || flash > 0.005) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = null;
        fxCtx.clearRect(0, 0, fxW, fxH);
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  function sparkleAt(el, count = 32, includeConfetti = false) {
    if (!el || reducedMotion) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.45;
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = includeConfetti ? rand(2.8, 9.6) : rand(1.6, 6.2);
      const isConfetti = includeConfetti && i % 2 === 0;
      particles.push({
        kind: isConfetti ? 'confetti' : 'star',
        x: cx + rand(-22, 22),
        y: cy + rand(-16, 16),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (isConfetti ? rand(1.8, 4.2) : rand(0.8, 2.2)),
        gravity: isConfetti ? 0.14 : 0.032,
        drag: isConfetti ? 0.978 : 0.96,
        size: rand(3.5, 9.5),
        w: rand(6, 10),
        h: rand(4, 6.5),
        color: isConfetti ? pick(CONFETTI) : pick(GOLD),
        opacity: rand(0.78, 1),
        rot: rand(0, Math.PI),
        rotSpeed: rand(-0.14, 0.14),
        life: 0,
        maxLife: isConfetti ? rand(65, 120) : rand(42, 86),
        seed: rand(0, 10)
      });
    }
    startLoop();
  }

  /* Living ambient petals & twinkling stardust */
  (function populateAmbient() {
    const host = document.getElementById('ambientLayer');
    if (!host || reducedMotion) return;
    const petalCount = fxW < 560 ? 7 : 12;
    for (let i = 0; i < petalCount; i++) {
      const p = document.createElement('span');
      p.className = 'amb-petal';
      p.style.cssText = `
        left:${rand(3, 96)}%;
        --sz:${rand(7, 11).toFixed(1)}px;
        --sway:${rand(-32, 32).toFixed(0)}px;
        --dur:${rand(15, 25).toFixed(1)}s;
        --dly:${rand(-22, 0).toFixed(1)}s;
        --op:${rand(0.4, 0.72).toFixed(2)};
      `;
      host.appendChild(p);
    }
    const starCount = fxW < 560 ? 11 : 18;
    for (let i = 0; i < starCount; i++) {
      const s = document.createElement('span');
      s.className = 'amb-star';
      s.style.cssText = `
        left:${rand(4, 96)}%;
        top:${rand(4, 96)}%;
        --sz:${rand(4, 7.5).toFixed(1)}px;
        --dur:${rand(3.2, 5.8).toFixed(1)}s;
        --dly:${rand(-5, 0).toFixed(1)}s;
      `;
      host.appendChild(s);
    }
  })();

  function transitionBloom() {
    if (reducedMotion) return;
    flash = 0.76;
    const cx = fxW * 0.5;
    const cy = fxH * 0.5;
    const count = fxW < 560 ? 50 : 72;
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(1.2, Math.min(fxW, fxH) * 0.014);
      particles.push({
        x: cx + rand(-24, 24),
        y: cy + rand(-24, 24),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - rand(0.4, 1.8),
        gravity: 0.022,
        drag: 0.975,
        size: rand(3.5, 9.5),
        color: pick(GOLD),
        opacity: rand(0.72, 0.96),
        rot: rand(0, Math.PI),
        rotSpeed: rand(-0.06, 0.06),
        life: 0,
        maxLife: rand(52, 92)
      });
    }
    startLoop();
  }

  /* ------------------------------------------------------------------------
     2. OPENING VIDEO — CUT FIRST 1.0 SECOND FOR INSTANT FLAMING ON TAP
     ------------------------------------------------------------------------ */
  const introOverlay = document.getElementById('introOverlay');
  const introVideo = document.getElementById('introVideo');
  const bgMusic = document.getElementById('bgMusic');
  const candleGate = document.getElementById('candleGate');
  const lightCandleBtn = document.getElementById('lightCandleBtn');
  const introControls = document.getElementById('introControls');
  const introProgress = document.getElementById('introProgress');
  const introProgressBar = document.getElementById('introProgressBar');
  const introSoundBtn = document.getElementById('introSoundBtn');
  const introSoundLabel = document.getElementById('introSoundLabel');
  const introSkipBtn = document.getElementById('introSkipBtn');
  const floatingMusicBtn = document.getElementById('floatingMusicBtn');
  const floatingMusicLabel = document.getElementById('floatingMusicLabel');

  let introDone = false;
  let introStarted = false;

  if (introVideo) {
    introVideo.muted = true;
    introVideo.defaultMuted = true;
  }
  if (bgMusic) {
    bgMusic.loop = true;
    bgMusic.addEventListener('ended', () => {
      bgMusic.currentTime = 0;
      bgMusic.play().catch(() => {});
    });
  }

  function seekPastFirstSecond() {
    try {
      if (introVideo.duration && introVideo.duration > VIDEO_START_OFFSET + 0.5 && introVideo.currentTime < VIDEO_START_OFFSET) {
        introVideo.currentTime = VIDEO_START_OFFSET;
      }
    } catch (_) {}
  }

  introVideo.addEventListener('loadedmetadata', seekPastFirstSecond);
  introVideo.addEventListener('canplay', seekPastFirstSecond, { once: true });

  function updateSoundUI(muted) {
    introVideo.muted = true;
    if (bgMusic) bgMusic.muted = muted;
    introSoundBtn.classList.toggle('is-unmuted', !muted);
    introSoundBtn.setAttribute('aria-label', muted ? 'Unmute audio' : 'Mute audio');
    introSoundLabel.textContent = muted ? 'Muted' : 'Sound';
    if (floatingMusicBtn) {
      floatingMusicBtn.classList.toggle('is-unmuted', !muted);
      floatingMusicBtn.setAttribute('aria-label', muted ? 'Unmute music' : 'Mute music');
    }
    if (floatingMusicLabel) {
      floatingMusicLabel.textContent = muted ? 'Muted' : 'Music';
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      bgMusic.muted = false;
      bgMusic.play().then(() => updateSoundUI(false)).catch(() => updateSoundUI(true));
    } else {
      updateSoundUI(!bgMusic.muted);
    }
  }

  function finishIntro() {
    if (introDone) return;
    introDone = true;

    transitionBloom();
    introOverlay.classList.add('is-exiting');
    document.body.classList.remove('intro-active');
    document.body.classList.add('hero-ready');
    if (floatingMusicBtn) floatingMusicBtn.hidden = false;

    window.setTimeout(() => {
      introOverlay.classList.add('is-hidden');
      try { introVideo.pause(); } catch (_) {}
      initScratchCard(false);
      loadVenueMap();
    }, 640);
  }

  function igniteAndPlay() {
    if (introStarted || introDone) return;
    introStarted = true;
    seekPastFirstSecond();
    updateSoundUI(false);

    // Keep the opening video muted and play the repeating background song
    introVideo.muted = true;
    const p = introVideo.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        introVideo.play().catch(finishIntro);
      });
    }

    if (bgMusic) {
      bgMusic.loop = true;
      bgMusic.volume = 0.85;
      bgMusic.currentTime = 0;
      const mp = bgMusic.play();
      if (mp && typeof mp.catch === 'function') {
        mp.catch(() => updateSoundUI(true));
      }
    }

    sparkleAt(lightCandleBtn, 32);
    candleGate.classList.add('is-hidden');
    introControls.hidden = false;
    introProgress.hidden = false;
  }

  // Tapping anywhere on the opening screen lights the candle & starts the video
  candleGate.addEventListener('click', igniteAndPlay);
  introSoundBtn.addEventListener('click', toggleMusic);
  if (floatingMusicBtn) floatingMusicBtn.addEventListener('click', toggleMusic);
  introSkipBtn.addEventListener('click', finishIntro);

  introVideo.addEventListener('timeupdate', () => {
    if (!introVideo.duration || introDone) return;
    const playableDur = Math.max(0.5, introVideo.duration - VIDEO_START_OFFSET);
    const elapsed = Math.max(0, introVideo.currentTime - VIDEO_START_OFFSET);
    const pct = Math.min(100, (elapsed / playableDur) * 100);
    introProgressBar.style.width = `${pct.toFixed(1)}%`;
  });

  introVideo.addEventListener('ended', () => {
    introProgressBar.style.width = '100%';
    finishIntro();
  });

  introVideo.addEventListener('error', () => {
    lightCandleBtn.addEventListener('click', finishIntro, { once: true });
  });

  /* ------------------------------------------------------------------------
     3. SWIPEABLE 3D POLAROID PHOTO CAROUSEL (All 5 Real Photos)
     ------------------------------------------------------------------------ */
  const carousel = document.getElementById('photoCarousel');
  const slides = Array.from(document.querySelectorAll('.polaroid-slide'));
  const dots = Array.from(document.querySelectorAll('.dot'));
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  let active = 0;
  let slideTimer = null;

  function renderCarousel() {
    const n = slides.length;
    const prev = (active - 1 + n) % n;
    const next = (active + 1) % n;
    slides.forEach((s, i) => {
      s.classList.remove('is-active', 'is-prev', 'is-next');
      if (i === active) s.classList.add('is-active');
      else if (i === prev) s.classList.add('is-prev');
      else if (i === next) s.classList.add('is-next');
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
  }

  function go(i) {
    active = (i + slides.length) % slides.length;
    renderCarousel();
  }

  function restartAuto() {
    clearInterval(slideTimer);
    if (reducedMotion) return;
    slideTimer = setInterval(() => go(active + 1), 4200);
  }

  if (carousel && slides.length) {
    renderCarousel();
    restartAuto();

    prevBtn.addEventListener('click', () => { go(active - 1); restartAuto(); });
    nextBtn.addEventListener('click', () => { go(active + 1); restartAuto(); });
    dots.forEach((dot) => dot.addEventListener('click', () => {
      go(parseInt(dot.dataset.slide, 10));
      restartAuto();
    }));

    let startX = null;
    carousel.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.carousel-btn')) return;
      startX = e.clientX;
    });
    carousel.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 34) {
        go(dx < 0 ? active + 1 : active - 1);
        restartAuto();
      }
    });
    carousel.addEventListener('pointercancel', () => { startX = null; });
  }

  /* ------------------------------------------------------------------------
     4. AGE REVEAL (ONLY place age appears)
     ------------------------------------------------------------------------ */
  const ageStage = document.getElementById('ageStage');
  const ageRevealBtn = document.getElementById('ageRevealBtn');

  if (ageRevealBtn && ageStage) {
    ageRevealBtn.addEventListener('click', () => {
      if (ageStage.dataset.revealed === 'true') return;
      ageStage.dataset.revealed = 'true';
      sparkleAt(ageRevealBtn, 72, true);
    });
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE HTML5 CANVAS SCRATCH CARD (ONLY date & time reveal)
     ------------------------------------------------------------------------ */
  const scratchCanvas = document.getElementById('scratchCanvas');
  const scratchShell = scratchCanvas ? scratchCanvas.closest('.scratch-shell') : null;
  const scratchCtx = scratchCanvas.getContext('2d', { willReadFrequently: true });
  const scratchPctText = document.getElementById('scratchPctText');
  const scratchRevealBtn = document.getElementById('scratchRevealBtn');
  const scratchResetBtn = document.getElementById('scratchResetBtn');
  const countdownSection = document.getElementById('countdownSection');

  let isScratching = false;
  let isRevealed = false;
  let lastPt = null;
  let strokeCount = 0;

  function drawFoil(w, h) {
    scratchCtx.globalCompositeOperation = 'source-over';
    scratchCtx.clearRect(0, 0, w, h);

    const g = scratchCtx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#e8cb7e');
    g.addColorStop(0.28, '#f8e6ad');
    g.addColorStop(0.54, '#cea042');
    g.addColorStop(0.78, '#f6dfa0');
    g.addColorStop(1, '#c89534');
    scratchCtx.fillStyle = g;
    scratchCtx.fillRect(0, 0, w, h);

    const sheen = scratchCtx.createLinearGradient(0, h * 0.1, w * 0.85, h * 0.9);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.45, 'rgba(255,253,242,0.42)');
    sheen.addColorStop(0.58, 'rgba(255,255,255,0)');
    scratchCtx.fillStyle = sheen;
    scratchCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 180; i++) {
      scratchCtx.fillStyle = i % 2 === 0
        ? `rgba(255,253,240,${rand(0.2, 0.65)})`
        : `rgba(150,108,24,${rand(0.12, 0.28)})`;
      scratchCtx.beginPath();
      scratchCtx.arc(rand(0, w), rand(0, h), rand(0.6, 1.9), 0, Math.PI * 2);
      scratchCtx.fill();
    }

    scratchCtx.strokeStyle = 'rgba(255,252,238,0.68)';
    scratchCtx.lineWidth = 1.3;
    scratchCtx.setLineDash([5, 5]);
    scratchCtx.strokeRect(10, 10, w - 20, h - 20);
    scratchCtx.setLineDash([]);

    scratchCtx.fillStyle = 'rgba(92, 60, 10, 0.92)';
    scratchCtx.textAlign = 'center';
    scratchCtx.textBaseline = 'middle';
    const fs = Math.max(14, Math.min(20, w * 0.056));
    scratchCtx.font = `800 ${fs}px "Playfair Display", Georgia, serif`;
    scratchCtx.fillText('Scratch Here', w * 0.5, h * 0.44);

    const sfs = Math.max(10, Math.min(12, w * 0.032));
    scratchCtx.font = `700 ${sfs}px "Plus Jakarta Sans", sans-serif`;
    scratchCtx.fillStyle = 'rgba(112, 76, 16, 0.8)';
    scratchCtx.fillText('TO REVEAL THE DATE', w * 0.5, h * 0.59);
  }

  function initScratchCard(forceReset = true) {
    if (!scratchCanvas) return;
    const rect = scratchCanvas.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 12) return;
    if (!forceReset && isRevealed) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scratchCanvas.width = Math.floor(rect.width * dpr);
    scratchCanvas.height = Math.floor(rect.height * dpr);
    scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFoil(rect.width, rect.height);

    if (forceReset) {
      isRevealed = false;
      scratchCanvas.classList.remove('is-cleared');
      if (scratchShell) scratchShell.classList.remove('is-revealed-shell');
      scratchRevealBtn.hidden = false;
      scratchResetBtn.hidden = true;
      scratchPctText.textContent = '0% revealed';
      strokeCount = 0;
      if (countdownSection) {
        countdownSection.classList.remove('is-open');
        countdownSection.setAttribute('aria-hidden', 'true');
      }
    }
  }

  function revealScratch() {
    if (isRevealed) return;
    isRevealed = true;
    isScratching = false;
    scratchCanvas.classList.add('is-cleared');
    if (scratchShell) scratchShell.classList.add('is-revealed-shell');
    scratchRevealBtn.hidden = true;
    scratchResetBtn.hidden = false;
    scratchPctText.textContent = 'Revealed!';
    sparkleAt(scratchCanvas, 88, true);

    // Reveal the live countdown ONLY after the scratch card is unveiled!
    if (countdownSection) {
      countdownSection.classList.add('is-open');
      countdownSection.setAttribute('aria-hidden', 'false');
      window.setTimeout(() => {
        countdownSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 360);
    }
  }

  function checkProgress() {
    if (isRevealed) return;
    const data = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let cleared = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++;
      if (data[i] < 128) cleared++;
    }
    const pct = total > 0 ? Math.min(100, Math.round((cleared / total) * 100)) : 0;
    scratchPctText.textContent = `${pct}% revealed`;
    if (pct >= 42) revealScratch();
  }

  function getPt(e) {
    const r = scratchCanvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function eraseAt(pt) {
    if (isRevealed) return;
    scratchCtx.globalCompositeOperation = 'destination-out';
    scratchCtx.lineCap = 'round';
    scratchCtx.lineJoin = 'round';
    scratchCtx.lineWidth = 42;
    scratchCtx.beginPath();
    if (lastPt) {
      scratchCtx.moveTo(lastPt.x, lastPt.y);
      scratchCtx.lineTo(pt.x, pt.y);
      scratchCtx.stroke();
    } else {
      scratchCtx.arc(pt.x, pt.y, 21, 0, Math.PI * 2);
      scratchCtx.fill();
    }
    lastPt = pt;
    strokeCount++;
    if (strokeCount % 6 === 0) checkProgress();
  }

  scratchCanvas.addEventListener('pointerdown', (e) => {
    if (isRevealed) return;
    e.preventDefault();
    isScratching = true;
    try { scratchCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    lastPt = null;
    eraseAt(getPt(e));
  });
  scratchCanvas.addEventListener('pointermove', (e) => {
    if (!isScratching || isRevealed) return;
    e.preventDefault();
    eraseAt(getPt(e));
  });
  const endScratch = () => {
    if (!isScratching) return;
    isScratching = false;
    lastPt = null;
    checkProgress();
  };
  scratchCanvas.addEventListener('pointerup', endScratch);
  scratchCanvas.addEventListener('pointercancel', endScratch);
  scratchRevealBtn.addEventListener('click', revealScratch);
  scratchResetBtn.addEventListener('click', () => initScratchCard(true));

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => initScratchCard(true));
  } else {
    window.addEventListener('load', () => initScratchCard(true));
  }

  let sTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(sTimer);
    sTimer = setTimeout(() => { if (!isRevealed) initScratchCard(false); }, 200);
  }, { passive: true });

  /* ------------------------------------------------------------------------
     6. LIVE COUNTDOWN (18 Dec 2028, 6:30 PM IST)
     ------------------------------------------------------------------------ */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const secRingFg = document.getElementById('secRingFg');
  const cdDone = document.getElementById('countdownArrived');

  const prevDigits = {};
  function setDigit(el, val, key) {
    if (prevDigits[key] === val) return;
    el.textContent = val;
    if (prevDigits[key] !== undefined && !reducedMotion) {
      el.classList.remove('is-tick');
      void el.offsetWidth;
      el.classList.add('is-tick');
    }
    prevDigits[key] = val;
  }

  function tickCountdown() {
    const diff = TARGET_EVENT_MS - Date.now();
    if (diff <= 0) {
      setDigit(cdDays, '000', 'd');
      setDigit(cdHours, '00', 'h');
      setDigit(cdMinutes, '00', 'm');
      setDigit(cdSeconds, '00', 's');
      cdDone.hidden = false;
      return;
    }
    const sec = Math.floor(diff / 1000);
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;

    setDigit(cdDays, String(d).padStart(d >= 100 ? 3 : 2, '0'), 'd');
    setDigit(cdHours, String(h).padStart(2, '0'), 'h');
    setDigit(cdMinutes, String(m).padStart(2, '0'), 'm');
    setDigit(cdSeconds, String(s).padStart(2, '0'), 's');
    if (secRingFg) {
      secRingFg.style.strokeDashoffset = String((182.2 * (1 - s / 59)).toFixed(1));
    }
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ------------------------------------------------------------------------
     7. SAVE DATE (.ics) & SHARE
     ------------------------------------------------------------------------ */
  document.getElementById('addToCalendarBtn').addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aarav Birthday//EN',
      'BEGIN:VEVENT',
      'UID:aarav-birthday-2028@invite',
      'DTSTAMP:20261220T090000Z',
      'DTSTART:20281218T130000Z',
      'DTEND:20281218T163000Z',
      "SUMMARY:Aarav's Birthday Celebration",
      'DESCRIPTION:Son of Arun Kumar & Priya Arun. Join us to celebrate Aarav!',
      'LOCATION:Sree Sarvah Banquets, T. Nagar, Chennai, Tamil Nadu',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Aarav-Birthday.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  /* ------------------------------------------------------------------------
     8. CALM SCROLL REVEALS
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
  /* Load Google Maps iframe cleanly AFTER intro closes & body unlocks,
     and re-sync on substantial viewport width changes (rotate / DevTools toggle) */
  const mapIframe = document.getElementById('venueMapIframe');
  let lastMapW = 0;

  function loadVenueMap(forceReload = false) {
    if (!mapIframe) return;
    const dataSrc = mapIframe.getAttribute('data-src');
    if (!dataSrc) return;
    const curW = Math.round(mapIframe.getBoundingClientRect().width);
    if (!mapIframe.getAttribute('src') || forceReload) {
      mapIframe.setAttribute('src', dataSrc);
      lastMapW = curW;
    }
  }

  if (mapIframe) {
    let mapResizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(mapResizeTimer);
      mapResizeTimer = setTimeout(() => {
        if (!mapIframe.getAttribute('src')) return;
        const w = Math.round(mapIframe.getBoundingClientRect().width);
        if (w > 40 && Math.abs(w - lastMapW) > 36) {
          loadVenueMap(true);
        }
      }, 280);
    }, { passive: true });
  }

  /* Scroll progress hairline & subtle background micro-parallax */
  const scrollProg = document.getElementById('scrollProgress');
  const bgLayers = document.querySelectorAll('.screen-bg');
  let scrollQueued = false;

  function onScrollFrame() {
    scrollQueued = false;
    const y = window.scrollY || window.pageYOffset;
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (scrollProg) {
      scrollProg.style.width = `${Math.min(100, (y / maxY) * 100).toFixed(2)}%`;
    }
    if (!reducedMotion) {
      bgLayers.forEach((bg) => {
        const offset = (bg.getBoundingClientRect().top - window.innerHeight * 0.5) * 0.028;
        bg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });
  onScrollFrame();
})();
