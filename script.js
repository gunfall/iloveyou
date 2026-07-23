/*
========================================================================================
 xx    xx      .ssssss.      ll             .ssssss.
 \x\  /x/    sS      Ss     ll            sS      Ss
  \x\/x/     Ss             ll            Ss
   \/\/       'Ssssss.      ll             'Ssssss.
   /\ /\             sS     ll                   sS
  /x/\x\     Ss     sS      ll            Ss     sS
 xx/  \xx\     'ssssss'      llllllll       'ssssss'
========================================================================================
*/

(() => {
  'use strict';

  const PASSWORD = 'ilovefemboy';

  const panelLogin = document.getElementById('panel-login');
  const panelDecrypt = document.getElementById('panel-decrypt');
  const panelLove = document.getElementById('panel-love');
  const panelHeartCloud = document.getElementById('panel-heart-cloud');

  const btn = document.getElementById('decrypt-btn');
  const statusEl = document.getElementById('status');
  const input = document.getElementById('password-input');
  const authError = document.getElementById('auth-error');

  const logLinesEl = document.getElementById('log-lines');
  const progressFill = document.getElementById('progress-fill');
  const progressPercent = document.getElementById('progress-percent');
  const accessGrantedEl = document.getElementById('access-granted');

  const loveText = document.getElementById('love-text');

  btn.dataset.text = btn.textContent.trim();

  // Matrix rain: falls as "I LOVE YOU" instead of random glyphs
  function initMatrixRain() {
    const canvas = document.getElementById('matrix-canvas');
    const ctx = canvas.getContext('2d');
    const PHRASE = 'I LOVE YOU ';

    let columns = [];

    function buildColumns(width, height) {
      const cols = [];
      let x = 0;

      while (x < width) {
        const fontSize = 14 + Math.random() * 8;
        cols.push({
          x,
          fontSize,
          y: Math.random() * -height,
          speed: 0.075 + Math.random() * 0.2,
          opacity: 0.45 + Math.random() * 0.5,
          charIndex: Math.floor(Math.random() * PHRASE.length),
          moved: 0,
        });
        x += fontSize * 0.85;
      }

      return cols;
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = buildColumns(canvas.width, canvas.height);
    }

    function draw() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      columns.forEach((col) => {
        ctx.font = `${col.fontSize}px monospace`;
        const char = PHRASE[col.charIndex % PHRASE.length];

        const isLeading = Math.random() < 0.05;
        ctx.fillStyle = isLeading
          ? '#c9ffe0'
          : `rgba(34, 255, 136, ${col.opacity})`;
        ctx.fillText(char, col.x, col.y);

        col.y += col.fontSize * col.speed * 0.6;
        col.moved += col.fontSize * col.speed * 0.6;
        while (col.moved >= col.fontSize) {
          col.charIndex++;
          col.moved -= col.fontSize;
        }

        if (col.y > canvas.height + col.fontSize && Math.random() > 0.985) {
          col.y = Math.random() * -200;
          col.speed = 0.075 + Math.random() * 0.2;
          col.opacity = 0.45 + Math.random() * 0.5;
        }
      });

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(draw);
  }

  // Login
  function setError(message) {
    authError.textContent = message;
    authError.classList.remove('hidden');
    statusEl.textContent = 'SYSTEM LOCKED';
  }

  function clearError() {
    authError.classList.add('hidden');
    authError.textContent = '';
  }

  function shakeButton() {
    btn.classList.remove('is-shaking');
    void btn.offsetWidth;
    btn.classList.add('is-shaking');
    setTimeout(() => btn.classList.remove('is-shaking'), 460);
  }

  function handleDecryptClick() {
    clearError();
    const value = (input?.value ?? '').trim();

    if (!value) {
      shakeButton();
      setError('ENTER PASSWORD');
      return;
    }

    if (value !== PASSWORD) {
      shakeButton();
      setError('ACCESS DENIED');
      input.value = '';
      return;
    }

    btn.disabled = true;
    statusEl.textContent = 'ACCESS GRANTED';
    switchPanel(panelLogin, panelDecrypt, runDecryptSequence);
  }

  btn.addEventListener('click', handleDecryptClick);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleDecryptClick();
  });

  // Panel transitions
  function switchPanel(fromPanel, toPanel, onShown) {
    fromPanel.classList.add('fading-out');
    setTimeout(() => {
      fromPanel.classList.add('hidden');
      fromPanel.classList.remove('fading-out');
      toPanel.classList.remove('hidden');
      if (typeof onShown === 'function') onShown();
    }, 550);
  }

  // Decrypt screen: typed logs + progress bar
  const LOG_MESSAGES = [
    '[BOOT] Initializing secure payload...',
    '[OK] Loading encrypted memory...',
    '[OK] Bypassing firewall...',
    '[OK] Cracking RSA keys...',
    '[OK] Recovering hidden signature...',
    '[OK] Injecting love protocol...',
    '[OK] Finalizing...',
  ];

  function formatLogHTML(message) {
    if (message.startsWith('[BOOT]')) {
      return `<span class="tag-boot">${message}</span>`;
    }
    if (message.startsWith('[OK]')) {
      const rest = message.slice(4);
      return `<span class="ok">[OK]</span>${rest}`;
    }
    return message;
  }

  function typeLine(container, fullText) {
    return new Promise((resolve) => {
      const lineEl = document.createElement('div');
      lineEl.className = 'log-line';
      container.appendChild(lineEl);

      let i = 0;
      const speed = 18;

      const timer = setInterval(() => {
        i++;
        const slice = fullText.slice(0, i);
        lineEl.innerHTML = formatLogHTML(slice) + '<span class="type-caret">▌</span>';

        if (i >= fullText.length) {
          clearInterval(timer);
          lineEl.innerHTML = formatLogHTML(fullText);
          resolve();
        }
      }, speed);
    });
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function animateProgressTo(target, duration) {
    return new Promise((resolve) => {
      const start = parseFloat(progressFill.style.width) || 0;
      const startTime = performance.now();

      function step(now) {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const value = start + (target - start) * t;

        progressFill.style.width = `${value}%`;
        progressPercent.textContent = `${Math.round(value)}%`;

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      }

      requestAnimationFrame(step);
    });
  }

  async function runDecryptSequence() {
    logLinesEl.innerHTML = '';
    progressFill.style.width = '0%';
    progressPercent.textContent = '0%';
    accessGrantedEl.classList.add('hidden');

    const progressStep = 100 / LOG_MESSAGES.length;

    for (let i = 0; i < LOG_MESSAGES.length; i++) {
      await typeLine(logLinesEl, LOG_MESSAGES[i]);
      await animateProgressTo(Math.round(progressStep * (i + 1)), 420);
      await delay(120);
    }

    await animateProgressTo(100, 200);

    await delay(300);
    accessGrantedEl.classList.remove('hidden');

    await delay(1400);
    switchPanel(panelDecrypt, panelLove, runLoveSequence);
  }

  // Love text screen
  async function runLoveSequence() {
    await delay(3000);
    loveText.classList.add('dissolve');
    await delay(1400);
    switchPanel(panelLove, panelHeartCloud, runHeartCloudSequence);
  }

  // Heart-cloud: 3D heart made of "I LOVE YOU" text, with a photo pinned in the middle
  const HEART_WORD = 'I LOVE YOU';
  const HEART_ROTATE_DEG_PER_SEC = 14;
  const HEART_TILT_DEG = 9;
  const HEART_SPACING_X = 62;
  const HEART_SPACING_Y = 30;
  const HEART_PULSE_BPM = 70;
  const HEART_PULSE_AMOUNT = 0.08;
  const HEART_PHOTO_SCALE = 0.8; // photo side length as a fraction of radiusScale
  const HEART_PHOTO_SRC = 'photo.png';
  const HEART_PHOTO_WATERMARK = 'x.sls';

  let heartCanvas = null;
  let heartCtx = null;
  let heartPoints = null;
  let heartCloudAnimHandle = null;
  let heartCloudStartTime = null;
  let heartRadiusScale = 0;

  const heartPhoto = new Image();
  let heartPhotoLoaded = false;
  heartPhoto.onload = () => { heartPhotoLoaded = true; };
  heartPhoto.src = HEART_PHOTO_SRC;

  // true if (mx, my) lies inside the classic heart curve
  function isInsideHeartCurve(mx, my) {
    const f = mx * mx + my * my - 1;
    const value = f * f * f - mx * mx * my * my * my;
    return value <= 0;
  }

  // heartbeat isn't a smooth sine wave — it's a quick double thump then a rest
  function heartbeatPulse(elapsedMs) {
    const periodMs = 60000 / HEART_PULSE_BPM;
    const t = (elapsedMs % periodMs) / periodMs;

    const thump = (center, width) => {
      const d = t - center;
      return Math.exp(-(d * d) / (2 * width * width));
    };

    const pulse = thump(0.06, 0.045) * 1 + thump(0.22, 0.055) * 0.55;
    return 1 + pulse * HEART_PULSE_AMOUNT;
  }

  // evenly-spaced grid sample across the heart interior
  function sampleHeartInteriorPoints(stepX, stepY) {
    const points = [];

    for (let mx = -1.3; mx <= 1.3; mx += stepX) {
      for (let my = -1.2; my <= 1.3; my += stepY) {
        const jx = mx + (Math.random() - 0.5) * stepX * 0.4;
        const jy = my + (Math.random() - 0.5) * stepY * 0.4;

        if (isInsideHeartCurve(jx, jy)) {
          const dist = Math.min(Math.sqrt(jx * jx + jy * jy) / 1.3, 1);
          points.push({ mx: jx, my: jy, dist });
        }
      }
    }

    return points;
  }

  // domes the flat heart interior into a 3D surface (thickest at center,
  // tapering to flat at the outline)
  function buildHeartPoints(radiusScale) {
    const zMax = radiusScale * 0.4;

    return sampleHeartInteriorPoints(stepXFor(radiusScale), stepYFor(radiusScale)).map((p) => {
      const thickness = Math.sqrt(Math.max(0, 1 - p.dist * p.dist));
      return {
        x: p.mx * radiusScale,
        y: -p.my * radiusScale,
        z: zMax * thickness,
      };
    });
  }

  function stepXFor(radiusScale) {
    return HEART_SPACING_X / radiusScale;
  }

  function stepYFor(radiusScale) {
    return HEART_SPACING_Y / radiusScale;
  }

  function resizeHeartCanvas() {
    if (!heartCanvas) return;
    const stage = heartCanvas.parentElement;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = window.devicePixelRatio || 1;
    heartCanvas.width = rect.width * dpr;
    heartCanvas.height = rect.height * dpr;
    heartCanvas.style.width = `${rect.width}px`;
    heartCanvas.style.height = `${rect.height}px`;
    heartCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    heartRadiusScale = Math.min(rect.width, rect.height) * 0.4;
    heartPoints = buildHeartPoints(heartRadiusScale);
  }

  // photo pinned at the heart's center, spinning in place using the same
  // angles as the rest of the heart (cos(angleY) foreshortens it into an
  // edge-on sliver and back out, like a card turning; cos(angleX) applies
  // the same gentle vertical tilt as the wobble)
  function drawHeartPhoto(cx, cy, angleY, angleX, pulseScale) {
    if (!heartPhotoLoaded || !heartRadiusScale) return;
    const side = heartRadiusScale * HEART_PHOTO_SCALE * pulseScale;
    const scaleX = Math.cos(angleY);
    const scaleY = Math.cos(angleX);
    
    heartCtx.save();
    heartCtx.translate(cx, cy);
    heartCtx.scale(scaleX, scaleY);
    heartCtx.drawImage(heartPhoto, -side / 2, -side / 2, side, side);
    heartCtx.font = '600 12px ui-monospace, Menlo, monospace';
    heartCtx.textAlign = 'right';
    heartCtx.textBaseline = 'bottom';
    heartCtx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    heartCtx.fillText(HEART_PHOTO_WATERMARK, side / 2 - 6, side / 2 - 6);
    heartCtx.restore();
  }

  // rotates + projects every point, depth-sorts, draws each as its own label
  function drawHeartCloud(elapsed) {
    const rect = heartCanvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (!width || !height || !heartPoints) return;

    heartCtx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const perspective = Math.min(width, height) * 1.15;

    const angleY = ((elapsed / 1000) * HEART_ROTATE_DEG_PER_SEC * Math.PI) / 180;
    const angleX = (Math.sin(elapsed * 0.00035) * HEART_TILT_DEG * Math.PI) / 180;

    const cosY = Math.cos(angleY), sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX), sinX = Math.sin(angleX);
    const pulseScale = heartbeatPulse(elapsed);

    const projected = heartPoints.map((p) => {
      const x = p.x * cosY - p.z * sinY;
      const zRotY = p.x * sinY + p.z * cosY;

      const y = p.y * cosX - zRotY * sinX;
      const z = p.y * sinX + zRotY * cosX;

      const scale = (perspective / (perspective + z)) * pulseScale;
      return { sx: cx + x * scale, sy: cy + y * scale, scale, z };
    });

    projected.sort((a, b) => b.z - a.z);

    for (const p of projected) {
      const depthT = Math.max(0, Math.min(1, (p.scale - 0.55) / 0.9));
      const fontSize = 12 + depthT * 10;
      const alpha = 0.35 + depthT * 0.65;

      heartCtx.font = `600 ${fontSize}px ui-monospace, Menlo, monospace`;
      heartCtx.textAlign = 'center';
      heartCtx.textBaseline = 'middle';
      heartCtx.fillStyle = `rgba(255, 143, 224, ${alpha.toFixed(2)})`;
      heartCtx.fillText(HEART_WORD, p.sx, p.sy);
    }

    drawHeartPhoto(cx, cy, angleY, angleX, pulseScale);
  }

  function heartCloudLoop(timestamp) {
    if (heartCloudStartTime === null) heartCloudStartTime = timestamp;
    drawHeartCloud(timestamp - heartCloudStartTime);
    heartCloudAnimHandle = requestAnimationFrame(heartCloudLoop);
  }

  function runHeartCloudSequence() {
    if (!heartCanvas) {
      heartCanvas = document.getElementById('heart-cloud-canvas');
      heartCtx = heartCanvas.getContext('2d');
      window.addEventListener('resize', () => {
        if (panelHeartCloud.classList.contains('hidden')) return;
        resizeHeartCanvas();
      });
    }

    resizeHeartCanvas();
    heartCloudStartTime = null;

    if (heartCloudAnimHandle) cancelAnimationFrame(heartCloudAnimHandle);
    heartCloudAnimHandle = requestAnimationFrame(heartCloudLoop);
  }

  initMatrixRain();
})();
