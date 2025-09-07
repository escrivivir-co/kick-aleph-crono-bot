// Matrix rain animation + countdown timer

(function () {
  // Canvas setup
  const canvas = document.getElementById('matrix');
  const ctx = canvas.getContext('2d');
  // Controls for FX
  const speedRange = document.getElementById('speedRange');
  const speedVal = document.getElementById('speedVal');
  const toneRange = document.getElementById('toneRange');
  const toneVal = document.getElementById('toneVal');

  function resize() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // scale drawing to CSS pixels
  }
  resize();
  window.addEventListener('resize', resize);

  // Characters for the rain
  const chars = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズヅブプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const charArr = Array.from(chars);

  // Columns and drops
  let columns = [];
  // dynamic state
  let baseSpeed = Number(localStorage.getItem('matrix-speed'));
  if (!Number.isFinite(baseSpeed)) baseSpeed = 1; // allow 0, fallback only on NaN/invalid
  let glow = parseInt(localStorage.getItem('matrix-tone') || '60', 10); // 0..100

  // Map raw slider (0..3) to effective speed with a cubic curve for finer control near 0
  function speedCurve(raw) {
    const MAX = 3;
    const x = Math.min(Math.max(raw, 0), MAX) / MAX; // 0..1
    return MAX * Math.pow(x, 3); // cubic easing
  }
  function formatSpeed(v) {
    return v < 1 ? v.toFixed(2) : v.toFixed(1);
  }

  // init sliders if present in DOM
  if (speedRange && speedVal) {
    speedRange.value = String(baseSpeed);
    const eff = speedCurve(baseSpeed);
    speedVal.textContent = `${formatSpeed(eff)}×`;
  }
  if (toneRange && toneVal) {
    toneRange.value = String(glow);
    toneVal.textContent = `${glow}%`;
  }
  function setupColumns() {
    const fontSize = 16;
    ctx.font = `${fontSize}px Consolas, Menlo, Monaco, monospace`;
    const colCount = Math.ceil(innerWidth / fontSize);
    columns = new Array(colCount).fill(0).map(() => ({
      y: Math.random() * innerHeight,
      speed: 2 + Math.random() * 3,
      trail: 0.15 + Math.random() * 0.15,
    }));
  }
  setupColumns();
  window.addEventListener('resize', setupColumns);

  function draw() {
  // Fading background for trails (use CSS pixel units after setTransform)
  const glowT = Math.min(1, Math.max(0, glow / 100));
  const bgR = 0;
  const bgG = Math.round(10 * glowT);
  const bgB = Math.round(8 * glowT);
  const fadeAlpha = 1 - glowT * 0.85; // 1.0 at 0% -> 0.15 at 100%
  ctx.fillStyle = `rgba(${bgR}, ${bgG}, ${bgB}, ${fadeAlpha})`;
  ctx.fillRect(0, 0, innerWidth, innerHeight);

    // If glow is 0, keep screen black (no characters/glow)
    if (glowT <= 0) {
      requestAnimationFrame(draw);
      return;
    }

    // Update tone/glow
    ctx.fillStyle = '#00ff9c';
    ctx.shadowColor = `rgba(0,255,156,${0.15 + glowT * 0.8})`; // 0.15..0.95
    ctx.shadowBlur = 6 + glowT * 18; // 6..24

    const fontSize = 16;
    for (let i = 0; i < columns.length; i++) {
      const column = columns[i];
      const text = charArr[Math.floor(Math.random() * charArr.length)];
      const x = i * fontSize;
      const y = column.y;
      ctx.fillText(text, x, y);

      const eff = speedCurve(baseSpeed);
      column.y += column.speed * fontSize * 0.6 * eff;
      if (column.y > innerHeight + Math.random() * 100) {
        column.y = -Math.random() * 300;
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  // Slider handlers
  if (speedRange && speedVal) {
    speedRange.addEventListener('input', () => {
  baseSpeed = Number(speedRange.value);
  if (!Number.isFinite(baseSpeed)) baseSpeed = 1; // keep 0 as valid
  const eff = speedCurve(baseSpeed);
  speedVal.textContent = `${formatSpeed(eff)}×`;
      localStorage.setItem('matrix-speed', String(baseSpeed));
    });
  }
  if (toneRange && toneVal) {
    toneRange.addEventListener('input', () => {
      glow = parseInt(toneRange.value, 10) || 60;
      toneVal.textContent = `${glow}%`;
      localStorage.setItem('matrix-tone', String(glow));
    });
  }
})();

// Countdown logic
(function () {
  const minutesInput = document.getElementById('minutes');
  const display = document.getElementById('display');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const stopBtn = document.getElementById('stopBtn');
  const resetBtn = document.getElementById('resetBtn');
  const soundToggle = document.getElementById('soundToggle');
  const soundBadge = document.getElementById('soundBadge');
  const pilotSelect = document.getElementById('pilotSelect');
  const pilotBadge = document.getElementById('pilotBadge');
  const pilotLogo = document.getElementById('pilotLogo');
  const sleepOverlay = document.getElementById('sleepOverlay');
  const sleepDisplay = document.getElementById('sleepDisplay');
  const sleepMinutesInput = document.getElementById('sleepMinutes');
  const sleepStartBtn = document.getElementById('sleepStartBtn');
  const endOverlay = document.getElementById('endOverlay');
  const endDisplay = document.getElementById('endDisplay');
  const endMinutesInput = document.getElementById('endMinutes');
  const endStartBtn = document.getElementById('endStartBtn');

  let remainingMs = 0; // milliseconds remaining
  let totalMs = 0; // original duration
  let timerId = null;
  let lastTick = 0;
  let state = 'idle'; // 'idle' | 'running' | 'paused' | 'stopped'

  function format(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function render() {
    display.textContent = format(remainingMs);
    document.title = `${display.textContent} — Matrix Timer`;
  }

  function tick(now) {
    const delta = now - lastTick;
    lastTick = now;
    remainingMs -= delta;
    if (remainingMs <= 0) {
      remainingMs = 0;
      stopTimer();
      // Optional: simple beep using Web Audio
      try { beep(); } catch {}
      return;
    }
    render();
    timerId = requestAnimationFrame(tick);
  }

  function startTimer() {
    if (state === 'running') return;

    if (state === 'idle' || state === 'stopped') {
      const minutes = parseInt(minutesInput.value, 10);
      if (Number.isNaN(minutes) || minutes < 0) {
        minutesInput.focus();
        return;
      }
      totalMs = minutes * 60 * 1000;
      remainingMs = totalMs;
    }
    if (remainingMs <= 0) return;

    state = 'running';
    lastTick = performance.now();
    timerId = requestAnimationFrame(tick);
  }

  function pauseTimer() {
    if (state !== 'running') return;
    state = 'paused';
    if (timerId) cancelAnimationFrame(timerId);
    timerId = null;
    render();
  }

  function stopTimer() {
    state = 'stopped';
    if (timerId) cancelAnimationFrame(timerId);
    timerId = null;
    remainingMs = 0;
    render();
  }

  function resetTimer() {
    if (timerId) cancelAnimationFrame(timerId);
    timerId = null;
    // If a duration was set, reset back to that; otherwise clear
    if (totalMs > 0) {
      remainingMs = totalMs;
      state = 'idle';
      render();
    } else {
      state = 'idle';
      remainingMs = totalMs = 0;
      minutesInput.value = '';
      display.textContent = '00:00';
      document.title = 'Matrix Timer';
    }
  }

  function beep() {
  if (!getSoundEnabled()) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.connect(g).connect(ctx.destination);
  o.type = 'triangle';
  o.frequency.value = 880;
  g.gain.setValueAtTime(0.001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  o.start();
  o.stop(ctx.currentTime + 0.4);
  }

  // Wire up UI
  startBtn.addEventListener('click', startTimer);
  pauseBtn.addEventListener('click', pauseTimer);
  stopBtn.addEventListener('click', stopTimer);
  resetBtn.addEventListener('click', resetTimer);

  minutesInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startTimer();
  });

  // Initialize display
  render();

  // --- Stream status (sound) & pilot ---
  function getSoundEnabled() {
    const v = localStorage.getItem('matrix-timer-sound');
    return v === null ? true : v === 'true';
  }
  function setSoundEnabled(v) {
    localStorage.setItem('matrix-timer-sound', String(v));
    soundToggle.setAttribute('aria-pressed', String(v));
    soundToggle.textContent = `Sonido: ${v ? 'Sí' : 'No'}`;
  // show badge only when no sound
  soundBadge.hidden = v;
  soundBadge.classList.toggle('is-hidden', v);
  }

  function getPilot() {
    return localStorage.getItem('matrix-timer-pilot') || 'ox';
  }
  function setPilot(id) {
    localStorage.setItem('matrix-timer-pilot', id);
    pilotSelect.value = id;
    pilotBadge.textContent = id === 'none' ? '—' : id === 'end' ? 'FIN' : `${id}`;
    setAvatarByPilot(id);
    setSleepMode(id === 'none');
    setEndMode(id === 'end');
    if (id !== 'none' && id !== 'end') {
      localStorage.setItem('matrix-timer-last-pilot', id);
    }
  }  function setAvatarByPilot(id) {
    // Known avatar files provided under /avatar
    const known = new Set(['ox', 'martinsantome', 'aleph']);
    if (id === 'none' || id === 'end') {
      pilotLogo.hidden = true;
      return;
    }
    if (known.has(id)) {
  pilotLogo.hidden = false;
  pilotLogo.alt = `Avatar ${id}`;
  pilotLogo.src = `avatar/${id}.png`;
    } else {
      // Fallback to generated initials badge look
  pilotLogo.hidden = false;
      // Use a data URL with SVG to render initials in a circle (no extra files)
      const initials = id.slice(0, 2).toUpperCase();
      const svg = encodeURIComponent(`
        <svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'>
          <defs>
            <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
              <stop offset='0%' stop-color='#083826'/>
              <stop offset='100%' stop-color='#0b4f38'/>
            </linearGradient>
          </defs>
          <rect width='100%' height='100%' rx='32' ry='32' fill='url(#g)'/>
          <text x='50%' y='54%' font-family='Consolas, Menlo, monospace' font-size='28' text-anchor='middle' fill='#00ff9c' font-weight='700'>${initials}</text>
        </svg>`);
  pilotLogo.src = `data:image/svg+xml,${svg}`;
    }
  }

  function setSleepMode(on) {
    if (!sleepOverlay) return;
    sleepOverlay.classList.toggle('is-hidden', !on);
    sleepOverlay.setAttribute('aria-hidden', String(!on));
    if (on) {
      // Prefill from storage
      const m = Number(localStorage.getItem('matrix-sleep-min'));
      if (Number.isFinite(m)) sleepMinutesInput.value = String(m);
      updateSleepDisplay();
    } else {
      stopSleepCountdown();
    }
  }

  function setEndMode(on) {
    if (!endOverlay) return;
    endOverlay.classList.toggle('is-hidden', !on);
    endOverlay.setAttribute('aria-hidden', String(!on));
    if (on) {
      // Prefill from storage
      const m = Number(localStorage.getItem('matrix-end-min'));
      if (Number.isFinite(m)) endMinutesInput.value = String(m);
      updateEndDisplay();
    } else {
      stopEndCountdown();
    }
  }

  // Wake from sleep on user interaction: Esc key
  function wakeFromSleep() {
    if (sleepOverlay && sleepOverlay.classList.contains('is-hidden')) return;
    // Restore to last pilot if any, else default 'ox'
    const last = localStorage.getItem('matrix-timer-last-pilot') || 'ox';
    setPilot(last);
  }
  function wakeFromEnd() {
    if (endOverlay && endOverlay.classList.contains('is-hidden')) return;
    // Restore to last pilot if any, else default 'ox'
    const last = localStorage.getItem('matrix-timer-last-pilot') || 'ox';
    setPilot(last);
  }
  // Exit sleep with Esc key only
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      wakeFromSleep();
      wakeFromEnd();
    }
  });
  // Exit sleep when clicking/tapping outside the content (on the overlay background)
  if (sleepOverlay) {
    sleepOverlay.addEventListener('click', (e) => {
      if (e.target === sleepOverlay) wakeFromSleep();
    });
    sleepOverlay.addEventListener('touchstart', (e) => {
      if (e.target === sleepOverlay) wakeFromSleep();
    }, { passive: true });
  }
  if (endOverlay) {
    endOverlay.addEventListener('click', (e) => {
      if (e.target === endOverlay) wakeFromEnd();
    });
    endOverlay.addEventListener('touchstart', (e) => {
      if (e.target === endOverlay) wakeFromEnd();
    }, { passive: true });
  }

  // Track last non-none pilot is handled inside setPilot

  // --- Sleep countdown ---
  let sleepRemainingMs = 0;
  let sleepTimerId = null;
  let sleepLastTick = 0;

  // --- End countdown ---
  let endRemainingMs = 0;
  let endTimerId = null;
  let endLastTick = 0;

  function formatMMSS(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function updateSleepDisplay() {
    if (!sleepDisplay) return;
    sleepDisplay.textContent = formatMMSS(sleepRemainingMs);
  }
  function updateEndDisplay() {
    if (!endDisplay) return;
    endDisplay.textContent = formatMMSS(endRemainingMs);
  }
  function sleepTick(now) {
    const delta = now - sleepLastTick;
    sleepLastTick = now;
    sleepRemainingMs -= delta;
    if (sleepRemainingMs <= 0) {
      sleepRemainingMs = 0;
      updateSleepDisplay();
      stopSleepCountdown();
      wakeFromSleep();
      return;
    }
    updateSleepDisplay();
    sleepTimerId = requestAnimationFrame(sleepTick);
  }

  function endTick(now) {
    const delta = now - endLastTick;
    endLastTick = now;
    endRemainingMs -= delta;
    if (endRemainingMs <= 0) {
      endRemainingMs = 0;
      updateEndDisplay();
      stopEndCountdown();
      // End mode stays on when countdown reaches 0
      return;
    }
    updateEndDisplay();
    endTimerId = requestAnimationFrame(endTick);
  }
  function startSleepCountdown(minutes) {
    const min = Math.max(0, Math.floor(minutes));
    localStorage.setItem('matrix-sleep-min', String(min));
    sleepRemainingMs = min * 60 * 1000;
    updateSleepDisplay();
    if (sleepTimerId) cancelAnimationFrame(sleepTimerId);
    sleepLastTick = performance.now();
    sleepTimerId = requestAnimationFrame(sleepTick);
  }
  function stopSleepCountdown() {
    if (sleepTimerId) cancelAnimationFrame(sleepTimerId);
    sleepTimerId = null;
  }

  function startEndCountdown(minutes) {
    const min = Math.max(0, Math.floor(minutes));
    localStorage.setItem('matrix-end-min', String(min));
    endRemainingMs = min * 60 * 1000;
    updateEndDisplay();
    if (endTimerId) cancelAnimationFrame(endTimerId);
    endLastTick = performance.now();
    endTimerId = requestAnimationFrame(endTick);
  }
  function stopEndCountdown() {
    if (endTimerId) cancelAnimationFrame(endTimerId);
    endTimerId = null;
  }
  if (sleepStartBtn) {
    sleepStartBtn.addEventListener('click', () => {
      const minutes = Number(sleepMinutesInput.value);
      if (!Number.isFinite(minutes) || minutes < 0) return;
      startSleepCountdown(minutes);
    });
  }
  if (endStartBtn) {
    endStartBtn.addEventListener('click', () => {
      const minutes = Number(endMinutesInput.value);
      if (!Number.isFinite(minutes) || minutes < 0) return;
      startEndCountdown(minutes);
    });
  }

  // Init from storage
  setSoundEnabled(getSoundEnabled());
  setPilot(getPilot());

  soundToggle.addEventListener('click', () => {
    setSoundEnabled(!getSoundEnabled());
  });

  pilotSelect.addEventListener('change', (e) => {
    setPilot(e.target.value);
  });
})();
